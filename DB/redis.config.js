import redis from "express-redis-cache";

const redisCache = redis({
  port: 6379,
  host: "localhost",
  prefix: "news_mgmt",
  expire: 60 * 60, // 1 Hour Cache Store
});

export default redisCache;
