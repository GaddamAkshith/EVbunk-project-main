import client from "../config/redis.js";

const clearRedis = async (req, res, next) => {
  try {
    const keys = await client.keys("nearest:*");
    if (keys.length > 0) {
      await client.del(keys);
      console.log(`🚮 Cleared nearest cache (${keys.length} keys removed)`);
    } else {
      console.log("ℹ No nearest cache keys found");
    }
  } catch (error) {
    console.error("Redis clear error:", error.message);
  }
  next();
};

export default clearRedis;
