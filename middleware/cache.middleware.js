import redisCache from "../DB/redis.config.js";

// * Pre-build the Redis cache middleware so routes only reference a plain
// * identifier. swagger-autogen cannot parse `redisCache.route()` inline and
// * silently drops every route that follows it.
export const newsCache = redisCache.route();
