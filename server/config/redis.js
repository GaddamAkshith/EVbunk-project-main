import { createClient } from "redis";
import dotenv from "dotenv";
dotenv.config();
let redisClient = null;
try {
  redisClient = createClient({
    url: process.env.REDIS_URL,
    socket: {
      reconnectStrategy: false,
    },
  });

  redisClient.on("error", (err) => {
    console.error("Redis Client Error:", err);
  });

  await redisClient.connect();
  console.log("✅ Redis connected");
} catch (err) {
  console.log("There is a error in connecting Redis, it's nor running maybe!!");
  console.error(err.message);
  redisClient = null;
}

export default redisClient;
