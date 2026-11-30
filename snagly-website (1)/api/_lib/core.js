// Shared server code for Snagly download credits. Files under api/_lib are not public endpoints.
import crypto from 'node:crypto';

export const LIMITS = { freeSingle: 3, freeBulk: 1, bulkMaxVideos: 2 };

const COOKIE = 'sn_did';
const COOKIE_MAX_AGE = 400 * 24 * 60 * 60; // Chrome's maximum cookie lifetime
const STATE_TTL = COOKIE_MAX_AGE;
const JOB_TTL_MS = 48 * 60 * 60 * 1000;
const MAX_JOBS = 300;
const DEFAULT_EXTENSION_ID = 'eabjfnlogjgafmbnjiohbodeknohpccj';

export class ApiError extends Error {
  constructor(status, code, extra) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

function intEnv(name, fallback) {
  const n = Number.parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function earnConfig() {
  const raw = (process.env.EARN_MODE || 'timer').toLowerCase();
  const key = process.env.APPLIXIR_API_KEY || '';
  let mode = raw === 'timer' || raw === 'applixir' ? raw : 'off';
  if (mode === 'applixir' && !key) mode = 'off';
  return {
    mode,
    creditsPerAd: Math.max(1, intEnv('CREDITS_PER_AD', 1)),
    minSeconds: Math.max(1, intEnv('EARN_MIN_SECONDS', 5)),
    dailyLimit: intEnv('EARN_DAILY_LIMIT', 5), // per device per day, 0 = no limit
    ipDailyLimit: intEnv('EARN_IP_DAILY_LIMIT', 25), // per network per day, 0 = no limit
    applixirKey: mode === 'applixir' ? key : '',
  };
}

// ---------- Redis (Upstash REST API) ----------

export async function redis(...command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new ApiError(503, 'not_configured');
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command.map(String)),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || body.error) {
    console.error('redis error', r.status, body.error);
    throw new ApiError(503, 'storage_error');
  }
  return body.result;
}

const UNLOCK = "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end";

async function withLock(id, fn) {
  const key = `sn:lock:${id}`;
  const owner = crypto.randomUUID();
  for (let attempt = 0; attempt < 60; attempt++) {
    if ((await redis('SET', key, owner, 'NX', 'PX', 10000)) === 'OK') {
      try {
        return await fn();
      } finally {
        await redis('EVAL', UNLOCK, 1, key, owner);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new ApiError(429, 'busy');
}

// ---------- Device identity ----------

function secret() {
  const s = process.env.DEVICE_SECRET || '';
  if (s.length < 32) throw new ApiError(503, 'not_configured');
  return s;
}

function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}

export function makeToken(id) {
  return `${id}.${sign(`device:${id}`)}`;
}

export function readToken(token) {
  if (typeof token !== 'string') return null;
  const [id, mac, extra] = token.split('.');
  if (extra !== undefined || !/^[a-f0-9]{32}$/.test(id || '') || !mac) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(`device:${id}`));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? id : null;
}

function cookieTokens(req) {
  return String(req.headers.cookie || '')
    .split(';')
    .map((p) => p.trim())
    .filter((p) => p.startsWith(`${COOKIE}=`))
    .map((p) => p.slice(COOKIE.length + 1));
}

export function setDeviceCookie(req, res, token) {
  const host = String(req.headers.host || '').split(':')[0];
  const domain = host === 'snagly.video' || host === 'www.snagly.video' ? '; Domain=snagly.video' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${token}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax${domain}`,
  );
}

/** Returns the id of an existing, validly signed device, or null. */
export function findDevice(req) {
  for (const t of [req.headers['x-snagly-device'], ...cookieTokens(req)]) {
    const id = readToken(t);
    if (id) return id;
  }
  return null;
}

/** One-way coded form of the caller's IP address, different every day. */
function ipCode(req, day) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim();
  return sign(`ip:${day}:${ip}`);
}

async function bump(key, ttlSeconds = 2 * 24 * 60 * 60) {
  const n = Number(await redis('INCR', key));
  if (n === 1) await redis('EXPIRE', key, ttlSeconds);
  return n;
}

/** Stops one network from collecting unlimited credits by creating new devices. */
export async function claimNetworkEarn(req, limit) {
  const day = today();
  if (limit && (await bump(`sn:earnip:${day}:${ipCode(req, day)}`)) > limit) {
    throw new ApiError(409, 'earn_limit');
  }
}

/** Daily number of different devices that opened the Earn page: key sn:earnusers:<day>. */
export async function countEarnVisitor(id) {
  const day = today();
  if ((await redis('SET', `sn:seen:${day}:${id}`, 1, 'NX', 'EX', 2 * 24 * 60 * 60)) === 'OK') {
    await bump(`sn:earnusers:${day}`, 90 * 24 * 60 * 60);
  }
}

/** Creates a device. After too many new devices from one network in a day, free credits start used up. */
export async function createDevice(req) {
  const id = crypto.randomBytes(16).toString('hex');
  const day = today();
  const count = await bump(`sn:newdev:${day}:${ipCode(req, day)}`);
  const limited = count > intEnv('NEW_DEVICES_PER_IP', 3);
  await saveState(id, {
    day,
    singleUsed: limited ? LIMITS.freeSingle : 0,
    bulkUsed: limited ? LIMITS.freeBulk : 0,
    bonus: 0,
    jobs: {},
    earn: null,
  });
  return id;
}

// ---------- Credit state ----------

export function today(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10); // UTC day, server clock only
}

async function saveState(id, state) {
  await redis('SET', `sn:dev:${id}`, JSON.stringify(state), 'EX', STATE_TTL);
}

function roll(state, now) {
  const day = today(now);
  if (state.day !== day) {
    state.day = day;
    state.singleUsed = 0;
    state.bulkUsed = 0;
    state.earnCount = 0;
    state.refunds = 0;
  }
  const entries = Object.entries(state.jobs)
    .filter(([, j]) => now - j.at < JOB_TTL_MS)
    .sort((a, b) => b[1].at - a[1].at);
  state.jobs = Object.fromEntries(entries);
}

export function view(state, now = Date.now()) {
  const d = new Date(now);
  const earn = earnConfig();
  return {
    earnEnabled: earn.mode !== 'off',
    earnDailyLimit: earn.dailyLimit,
    earnLeftToday: earn.dailyLimit ? Math.max(0, earn.dailyLimit - (state.earnCount || 0)) : null,
    freeSingleLeft: Math.max(0, LIMITS.freeSingle - state.singleUsed),
    freeBulkLeft: Math.max(0, LIMITS.freeBulk - state.bulkUsed),
    bonus: state.bonus,
    freeSinglePerDay: LIMITS.freeSingle,
    freeBulkPerDay: LIMITS.freeBulk,
    bulkMaxVideos: LIMITS.bulkMaxVideos,
    resetsAt: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1),
  };
}

/** Loads a device, applies the daily reset, runs fn on it and saves, all under a lock. */
export async function updateState(id, fn) {
  return withLock(id, async () => {
    const raw = await redis('GET', `sn:dev:${id}`);
    // A validly signed id with no stored state (expired or wiped) starts with a fresh day.
    const state = raw
      ? JSON.parse(raw)
      : { day: today(), singleUsed: 0, bulkUsed: 0, bonus: 0, jobs: {}, earn: null };
    const now = Date.now();
    roll(state, now);
    const result = await fn(state, now);
    await saveState(id, state);
    return { result, credits: view(state, now) };
  });
}

const JOB_ID = /^[A-Za-z0-9-]{8,64}$/;

/** Takes credits when a download starts. Safe to retry with the same jobId. */
export function reserve(state, now, { jobId, type, count }) {
  if (!JOB_ID.test(jobId || '')) throw new ApiError(400, 'bad_job');
  if (type !== 'single' && type !== 'bulk') throw new ApiError(400, 'bad_type');
  const n = type === 'single' ? 1 : count;
  if (!Number.isInteger(n) || n < 1 || n > LIMITS.bulkMaxVideos) throw new ApiError(400, 'bad_count');

  if (Object.hasOwn(state.jobs, jobId)) {
    const old = state.jobs[jobId];
    if (old.settled || old.type !== type || old.count !== n) throw new ApiError(409, 'job_closed');
    return { source: old.source };
  }
  if (Object.keys(state.jobs).length >= MAX_JOBS) throw new ApiError(429, 'too_many_jobs');

  const usedKey = type === 'single' ? 'singleUsed' : 'bulkUsed';
  const limit = type === 'single' ? LIMITS.freeSingle : LIMITS.freeBulk;
  let source;
  if (state[usedKey] < limit) {
    state[usedKey] += 1;
    source = 'free';
  } else if (state.bonus >= n) {
    state.bonus -= n; // 1 earned credit = 1 video
    source = 'bonus';
  } else {
    throw new ApiError(409, 'no_credits', { credits: view(state, now) });
  }
  state.jobs[jobId] = { type, count: n, source, day: state.day, at: now, settled: false };
  return { source };
}

/** Closes a job. Videos that were not saved (cancel or failure) are given back. */
export function settle(state, { jobId, completed }) {
  if (!JOB_ID.test(jobId || '')) throw new ApiError(400, 'bad_job');
  if (!Object.hasOwn(state.jobs, jobId)) throw new ApiError(404, 'unknown_job');
  const job = state.jobs[jobId];
  if (job.settled) return { refunded: 0, repeated: true };
  if (!Number.isInteger(completed) || completed < 0 || completed > job.count) {
    throw new ApiError(400, 'bad_completed');
  }
  let refunded = 0;
  // Cancels are returned, but only so many per day, so cancelling cannot be used as a loophole.
  const limit = intEnv('MAX_REFUNDS_PER_DAY', 20);
  if (completed < job.count && limit && (state.refunds || 0) >= limit) {
    job.settled = true;
    return { refunded, refundLimit: true };
  }
  if (job.source === 'bonus') {
    refunded = job.count - completed;
    state.bonus += refunded;
  } else if (completed === 0 && job.day === state.day) {
    // A free bulk run is returned only if nothing at all was saved.
    const usedKey = job.type === 'single' ? 'singleUsed' : 'bulkUsed';
    if (state[usedKey] > 0) {
      state[usedKey] -= 1;
      refunded = 1;
    }
  }
  if (refunded > 0) state.refunds = (state.refunds || 0) + 1;
  job.settled = true;
  return { refunded };
}

// ---------- HTTP ----------

export function requireExtensionOrigin(req) {
  const ids = (process.env.EXTENSION_IDS || DEFAULT_EXTENSION_ID).split(',').map((s) => s.trim());
  const origin = req.headers.origin || '';
  if (!ids.some((id) => origin === `chrome-extension://${id}`)) throw new ApiError(403, 'bad_origin');
}

export function requireSiteOrigin(req) {
  let host = '';
  try {
    const u = new URL(req.headers.origin);
    if (u.protocol === 'https:' || u.hostname === 'localhost') host = u.host;
  } catch {
    /* missing or invalid Origin */
  }
  if (!host || host !== req.headers.host) throw new ApiError(403, 'bad_origin');
}

export function handler(fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method !== 'POST') throw new ApiError(405, 'method_not_allowed');
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const data = await fn(req, res, body);
      res.status(200).json({ ok: true, ...data });
    } catch (e) {
      if (e instanceof ApiError) {
        res.status(e.status).json({ ok: false, error: e.code, ...e.extra });
      } else {
        console.error(e);
        res.status(500).json({ ok: false, error: 'server_error' });
      }
    }
  };
}
