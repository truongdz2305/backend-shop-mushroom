// utils/idempotency.js
const inMemory = new Map();

function checkAndStoreIdempotency(key) {
  const finalKey = key || cryptoRandom();
  if (inMemory.has(finalKey)) return { ok: false, key: finalKey };
  inMemory.set(finalKey, Date.now());
  return { ok: true, key: finalKey };
}

function cryptoRandom() {
  return global?.crypto?.randomUUID?.() || require('crypto').randomUUID();
}

module.exports = { checkAndStoreIdempotency };
