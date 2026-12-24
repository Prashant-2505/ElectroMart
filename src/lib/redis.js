import Redis from 'ioredis';

const CACHE_PREFIX = 'electromart:';
const DEFAULT_TTL_SECONDS = 300;
const MEMORY_MAX_ENTRIES = 250;

// Persist client and L1 fallback cache across Next.js HMR reloads
const globalForRedis = globalThis;

if (!globalForRedis.__electroMartCacheStats) {
  globalForRedis.__electroMartCacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    invalidations: 0,
    errors: 0,
    backend: 'memory',
  };
}

if (!globalForRedis.__electroMartMemoryCache) {
  globalForRedis.__electroMartMemoryCache = new Map();
}

const memoryCache = globalForRedis.__electroMartMemoryCache;
const stats = globalForRedis.__electroMartCacheStats;

function buildKey(key) {
  return key.startsWith(CACHE_PREFIX) ? key : `${CACHE_PREFIX}${key}`;
}

function memoryGet(fullKey) {
  const entry = memoryCache.get(fullKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(fullKey);
    return null;
  }
  return entry.value;
}

function memorySet(fullKey, value, ttlSeconds) {
  if (memoryCache.size >= MEMORY_MAX_ENTRIES) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(fullKey, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

function memoryDeletePattern(pattern) {
  const regexStr = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  const regex = new RegExp(`^${regexStr}$`);
  for (const key of memoryCache.keys()) {
    if (regex.test(key)) {
      memoryCache.delete(key);
    }
  }
}

export function getRedisClient() {
  if (globalForRedis.__electroMartRedisUnavailable) {
    if (Date.now() < globalForRedis.__electroMartRedisRetryAt) {
      return null;
    }
    globalForRedis.__electroMartRedisUnavailable = false;
  }

  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

  if (!globalForRedis.__electroMartRedis) {
    try {
      const client = new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        connectTimeout: 800,
        commandTimeout: 600,
        enableOfflineQueue: false,
        retryStrategy(times) {
          if (times > 2) {
            return null;
          }
          return Math.min(times * 150, 500);
        },
      });

      client.on('ready', () => {
        stats.backend = 'redis';
        globalForRedis.__electroMartRedisUnavailable = false;
      });

      client.on('error', () => {
        stats.errors += 1;
        stats.backend = 'memory';
        globalForRedis.__electroMartRedisUnavailable = true;
        globalForRedis.__electroMartRedisRetryAt = Date.now() + 30_000;
      });

      globalForRedis.__electroMartRedis = client;
    } catch {
      globalForRedis.__electroMartRedisUnavailable = true;
      globalForRedis.__electroMartRedisRetryAt = Date.now() + 30_000;
      stats.backend = 'memory';
      return null;
    }
  }

  return globalForRedis.__electroMartRedis;
}

async function ensureConnected(client) {
  if (!client) return false;
  if (client.status === 'ready') return true;
  if (client.status === 'connecting' || client.status === 'connect') {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), 600);
      client.once('ready', () => {
        clearTimeout(timer);
        resolve(true);
      });
      client.once('error', () => {
        clearTimeout(timer);
        resolve(false);
      });
    });
  }
  try {
    await client.connect();
    return client.status === 'ready';
  } catch {
    globalForRedis.__electroMartRedisUnavailable = true;
    globalForRedis.__electroMartRedisRetryAt = Date.now() + 30_000;
    stats.backend = 'memory';
    return false;
  }
}

export async function cacheGet(key) {
  const fullKey = buildKey(key);
  const client = getRedisClient();

  if (client && (await ensureConnected(client))) {
    try {
      const raw = await client.get(fullKey);
      if (raw !== null) {
        stats.hits += 1;
        stats.backend = 'redis';
        return JSON.parse(raw);
      }
      stats.misses += 1;
      return null;
    } catch {
      stats.errors += 1;
    }
  }

  const memVal = memoryGet(fullKey);
  if (memVal !== null) {
    stats.hits += 1;
    return memVal;
  }
  stats.misses += 1;
  return null;
}

export async function cacheSet(key, value, ttlSeconds = DEFAULT_TTL_SECONDS) {
  const fullKey = buildKey(key);
  const safeTtl = Math.max(5, Number(ttlSeconds) || DEFAULT_TTL_SECONDS);
  memorySet(fullKey, value, safeTtl);
  stats.sets += 1;

  const client = getRedisClient();
  if (client && (await ensureConnected(client))) {
    try {
      await client.set(fullKey, JSON.stringify(value), 'EX', safeTtl);
      stats.backend = 'redis';
      return true;
    } catch {
      stats.errors += 1;
    }
  }
  return false;
}

export async function cacheDel(key) {
  const fullKey = buildKey(key);
  memoryCache.delete(fullKey);
  stats.invalidations += 1;

  const client = getRedisClient();
  if (client && (await ensureConnected(client))) {
    try {
      await client.del(fullKey);
    } catch {
      stats.errors += 1;
    }
  }
}

export async function cacheInvalidatePattern(pattern = '*') {
  const fullPattern = buildKey(pattern);
  memoryDeletePattern(fullPattern);
  stats.invalidations += 1;

  const client = getRedisClient();
  if (client && (await ensureConnected(client))) {
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await client.scan(
          cursor,
          'MATCH',
          fullPattern,
          'COUNT',
          100
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await client.del(...keys);
        }
      } while (cursor !== '0');
    } catch {
      stats.errors += 1;
    }
  }
}

export async function withCache(key, ttlSeconds, fetcher) {
  const cached = await cacheGet(key);
  if (cached !== null) {
    return { data: cached, cacheStatus: 'HIT', backend: stats.backend };
  }
  const fresh = await fetcher();
  if (fresh !== undefined && fresh !== null) {
    await cacheSet(key, fresh, ttlSeconds);
  }
  return { data: fresh, cacheStatus: 'MISS', backend: stats.backend };
}

export async function getCacheStats() {
  const client = getRedisClient();
  let redisConnected = false;
  let keyCount = memoryCache.size;

  if (client && (await ensureConnected(client))) {
    try {
      redisConnected = true;
      stats.backend = 'redis';
      const pong = await client.ping();
      if (pong === 'PONG') {
        const keys = await client.keys(`${CACHE_PREFIX}*`);
        keyCount = keys.length;
      }
    } catch {
      redisConnected = false;
    }
  }

  const totalRequests = stats.hits + stats.misses;
  const hitRate =
    totalRequests > 0 ? Math.round((stats.hits / totalRequests) * 1000) / 10 : 0;

  return {
    backend: redisConnected ? 'redis' : 'memory',
    connected: redisConnected,
    keyCount,
    hits: stats.hits,
    misses: stats.misses,
    hitRate,
    sets: stats.sets,
    invalidations: stats.invalidations,
    errors: stats.errors,
  };
}
