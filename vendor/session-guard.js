"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// build-local/owrp/src/session-guard.ts
var session_guard_exports = {};
__export(session_guard_exports, {
  authorizeSession: () => authorizeSession
});
module.exports = __toCommonJS(session_guard_exports);
function valid(session) {
  return session !== null && session.trust === "verified" && Number.isSafeInteger(session.accountId) && session.accountId > 0 && Number.isSafeInteger(session.characterId) && session.characterId > 0 && typeof session.generation === "string" && session.generation.length > 0;
}
async function authorizeSession(playerId, capability, reader) {
  if (!Number.isSafeInteger(playerId) || playerId < 0 || typeof capability !== "string" || !/^[a-z][a-z0-9.:-]{0,63}$/.test(capability)) throw new Error("INVALID_AUTHORIZATION_REQUEST");
  const live = reader.read(playerId);
  if (!valid(live)) throw new Error("VERIFIED_SESSION_REQUIRED");
  const before = { ...live };
  if (await reader.hasCapability(playerId, capability) !== true) throw new Error("CAPABILITY_REQUIRED");
  const after = reader.read(playerId);
  if (!valid(after) || after.accountId !== before.accountId || after.characterId !== before.characterId || after.generation !== before.generation) throw new Error("SESSION_CHANGED");
  return Object.freeze(before);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  authorizeSession
});
