const rateLimitCache = new Map<string, { count: number; resetTime: number }>();

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
}

/**
 * Basic in-memory rate limiter.
 * In a real production app (or distributed Cloud Run environment), 
 * use Vercel KV, Redis, or Supabase for distributed rate limiting.
 */
export function rateLimit(identifier: string, options: RateLimitOptions) {
  const now = Date.now();
  const record = rateLimitCache.get(identifier);

  if (!record || now > record.resetTime) {
    // New window
    rateLimitCache.set(identifier, {
      count: 1,
      resetTime: now + options.windowMs,
    });
    return { success: true, limit: options.maxRequests, remaining: options.maxRequests - 1 };
  }

  if (record.count >= options.maxRequests) {
    // Rate limited
    return { success: false, limit: options.maxRequests, remaining: 0 };
  }

  // Increment
  record.count += 1;
  rateLimitCache.set(identifier, record);
  
  return { 
    success: true, 
    limit: options.maxRequests, 
    remaining: options.maxRequests - record.count 
  };
}
