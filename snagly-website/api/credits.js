// Used only by the Snagly extension: read credits, take them when a download starts, settle when it ends.
import {
  ApiError,
  createDevice,
  findDevice,
  handler,
  makeToken,
  requireExtensionOrigin,
  reserve,
  setDeviceCookie,
  settle,
  updateState,
} from './_lib/core.js';

export default handler(async (req, res, body) => {
  requireExtensionOrigin(req);
  const { action } = body;
  if (!['state', 'reserve', 'settle'].includes(action)) throw new ApiError(400, 'bad_action');

  let id = findDevice(req);
  if (!id) {
    if (action !== 'state') throw new ApiError(401, 'no_device');
    id = await createDevice(req);
  }
  const device = makeToken(id);
  setDeviceCookie(req, res, device);

  const { result, credits } = await updateState(id, (state, now) => {
    if (action === 'reserve') return reserve(state, now, body);
    if (action === 'settle') return settle(state, body);
    return {};
  });
  return { ...result, device, credits };
});
