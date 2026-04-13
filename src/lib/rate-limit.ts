type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const globalForRateLimit = globalThis as unknown as {
  guardianRateLimit?: Map<string, RateLimitRecord>;
};

const store = globalForRateLimit.guardianRateLimit ?? new Map<string, RateLimitRecord>();
globalForRateLimit.guardianRateLimit = store;

export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 10 * 60 * 1000,
) {
  const now = Date.now();
  const record = store.get(key);

  if (!record || record.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count += 1;
  store.set(key, record);
  return { allowed: true, remaining: limit - record.count, resetAt: record.resetAt };
}
