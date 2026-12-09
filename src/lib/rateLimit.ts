/**
 * Zero-dependency in-memory sliding-window rate limiter for serverless / Node API routes.
 * Enforces per-IP request limits with automatic TTL pruning and bounded bucket size.
 */

import { NextResponse } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
  expiresAt: number;
}

export interface RateLimitOptions {
  /** Logical endpoint bucket name (e.g., "razorpay:create-order") */
  bucket: string;
  /** Maximum requests allowed per IP within windowMs */
  limit: number;
  /** Sliding window duration in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const MAX_TRACKED_KEYS = 5000;
const store = new Map<string, RateLimitEntry>();
let lastCleanupAt = 0;

function pruneExpiredEntries(now: number): void {
  if (now - lastCleanupAt < 30_000 && store.size < MAX_TRACKED_KEYS) {
    return;
  }
  lastCleanupAt = now;

  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }

  // Hard cap protection against spoofed-IP memory exhaustion
  if (store.size >= MAX_TRACKED_KEYS) {
    const overflow = store.size - MAX_TRACKED_KEYS + 500;
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp.slice(0, 64);
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }

  return "127.0.0.1";
}

export function checkRateLimit(
  request: Request,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  pruneExpiredEntries(now);

  const ip = getClientIp(request);
  const key = `${options.bucket}:${ip}`;
  const windowStart = now - options.windowMs;

  const existing = store.get(key);
  const recentTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (recentTimestamps.length >= options.limit) {
    const oldestInWindow = recentTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldestInWindow + options.windowMs - now);
    const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);

    store.set(key, {
      timestamps: recentTimestamps,
      expiresAt: now + options.windowMs,
    });

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recentTimestamps.push(now);
  store.set(key, {
    timestamps: recentTimestamps,
    expiresAt: now + options.windowMs,
  });

  return {
    allowed: true,
    remaining: Math.max(0, options.limit - recentTimestamps.length),
    retryAfterSeconds: 0,
  };
}

export function rateLimitExceededResponse<T>(
  body: T,
  retryAfterSeconds: number
): NextResponse<T> {
  return NextResponse.json(body, {
    status: 429,
    headers: {
      "Retry-After": String(retryAfterSeconds),
      "Cache-Control": "no-store",
    },
  });
}
