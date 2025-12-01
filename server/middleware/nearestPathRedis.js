import client from "../config/redis.js";

const nearestPathRedis = async (req, res, next) => {
  const {
    lat,
    lon,
    sortBy = "distance",
    orderBy = "asc",
    rating = 0,
    chargerType = "",
    range = 20,
  } = req.body;
  //   let exists = await client.exists(`${lat}_${lon}`);
  const redisKey = `${lat}_${lon}_${sortBy}_${orderBy}_${rating}_${
    chargerType || "all"
  }_${range}`;
  let exists = await client.exists(redisKey);
  if (exists) {
    //if we do have it in cache, send the raw html from cache
    console.log("Show List from cache");
    let nearestStations = await client.get(redisKey);
    console.log("Sending nearest stations from Redis....");

    return res
      .status(200)
      .json(
        typeof nearestStations === "string"
          ? JSON.parse(nearestStations)
          : nearestStations
      );
  } else {
    next();
  }
};

export default nearestPathRedis;
