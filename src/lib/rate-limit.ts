import { connectDB, isMongoConfigured } from "./db";
import { RateLimit } from "@/models/RateLimit";

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export async function checkRateLimit(
  key: string,
  limit = 10,
  windowSeconds = 300
): Promise<RateLimitResult> {
  const now = Date.now();

  if (isMongoConfigured()) {
    try {
      await connectDB();
      const existing = await RateLimit.findOne({ key });
      if (!existing || existing.resetAt.getTime() < now) {
        await RateLimit.findOneAndUpdate(
          { key },
          { count: 1, resetAt: new Date(now + windowSeconds * 1000) },
          { upsert: true, new: true }
        );
        return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
      }
      if (existing.count >= limit) {
        const retry = Math.max(1, Math.ceil((existing.resetAt.getTime() - now) / 1000));
        return { allowed: false, remaining: 0, retryAfterSeconds: retry };
      }
      existing.count += 1;
      await existing.save();
      return {
        allowed: true,
        remaining: Math.max(0, limit - existing.count),
        retryAfterSeconds: 0,
      };
    } catch {
      // Fall through to memory limiter if DB unavailable
    }
  }

  const bucket = memoryBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }
  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  bucket.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - bucket.count), retryAfterSeconds: 0 };
}
