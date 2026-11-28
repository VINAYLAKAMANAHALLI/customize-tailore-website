/**
 * Lightweight zero-dependency in-memory TTL cache.
 */
const store = new Map();

/**
 * Retrieve a cached value by key. Returns null if missing or expired.
 * @param {string} key
 * @returns {*}
 */
export const get = (key) => {
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value;
};

/**
 * Store a value in the cache with a TTL in seconds.
 * @param {string} key
 * @param {*} value
 * @param {number} [ttlSeconds=60]
 */
export const set = (key, value, ttlSeconds = 60) => {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  store.set(key, { value, expiresAt });
};

/**
 * Delete a specific key or all keys starting with the given prefix.
 * @param {string} prefixOrKey
 */
export const del = (prefixOrKey) => {
  if (!prefixOrKey) return;
  for (const key of store.keys()) {
    if (key === prefixOrKey || key.startsWith(prefixOrKey)) {
      store.delete(key);
    }
  }
};

/**
 * Clear all cached entries.
 */
export const clear = () => {
  store.clear();
};

export default { get, set, del, clear };
