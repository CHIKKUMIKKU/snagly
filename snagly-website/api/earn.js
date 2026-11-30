// Used only by the /earn page on this website.
import crypto from 'node:crypto';
import {
  ApiError,
  claimNetworkEarn,
  countEarnVisitor,
  earnConfig,
  findDevice,
  handler,
  makeToken,
  requireSiteOrigin,
  setDeviceCookie,
  updateState,
} from './_lib/core.js';

const SESSION_MS = 15 * 60 * 1000;

export default handler(async (req, res, body) => {
  requireSiteOrigin(req);
  const { action, sessionId } = body;
  if (!['status', 'start', 'complete'].includes(action)) throw new ApiError(400, 'bad_action');

  const config = earnConfig();
  const id = findDevice(req); // The website never creates devices; the extension does.
  if (action === 'status' && !id) return { ...config, linked: false };
  if (!id) throw new ApiError(401, 'no_device');
  setDeviceCookie(req, res, makeToken(id));
  if (action !== 'status' && config.mode === 'off') throw new ApiError(409, 'earn_unavailable');
  if (action === 'status') await countEarnVisitor(id);

  const limitReached = (state) => config.dailyLimit && (state.earnCount || 0) >= config.dailyLimit;

  const { result, credits } = await updateState(id, async (state, now) => {
    if (action === 'start') {
      if (limitReached(state)) throw new ApiError(409, 'earn_limit');
      // Only one open session per device, so many tabs cannot collect credits in parallel.
      state.earn = { sid: crypto.randomUUID(), at: now };
      return { sessionId: state.earn.sid };
    }
    if (action === 'complete') {
      const s = state.earn;
      if (!s || s.sid !== sessionId || now - s.at > SESSION_MS) throw new ApiError(409, 'bad_session');
      const waitMs = config.minSeconds * 1000 - (now - s.at);
      if (waitMs > 0) throw new ApiError(425, 'too_early', { retryAfterMs: waitMs });
      if (limitReached(state)) throw new ApiError(409, 'earn_limit');
      await claimNetworkEarn(req, config.ipDailyLimit);
      state.earn = null;
      state.earnCount = (state.earnCount || 0) + 1;
      state.bonus += config.creditsPerAd;
      return { added: config.creditsPerAd };
    }
    return {};
  });
  return { ...config, linked: true, ...result, credits };
});
