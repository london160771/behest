import { BehestError } from '../../core/errors.js';
import { RATE_LIMITS, RATE_LIMIT_WINDOW_MS } from '../../config/app.js';

export function createRateLimiter({ limits = RATE_LIMITS, windowMs = RATE_LIMIT_WINDOW_MS } = {}) {
  const windows = new Map();
  return function hit(bucket, key, now) {
    const id = `${bucket}:${key}`;
    const start = now - (now % windowMs);
    const entry = windows.get(id);
    const count = entry && entry.start === start ? entry.count + 1 : 1;
    windows.set(id, { start, count });
    if (count > limits[bucket]) throw new BehestError('RATE_LIMITED', `Too many ${bucket} requests; limit ${limits[bucket]} per minute`);
  };
}
