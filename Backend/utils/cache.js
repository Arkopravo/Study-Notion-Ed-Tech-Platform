const redisClient = require("../config/redis");

// get cached data
async function getCache(key) {
    try {
        return await redisClient.get(key);
    } catch(error) {
        console.error("Redis GET CACHE error: ", error.message);
        return null;
    }
}

// store data with expiration
async function setCache(key, data, ttl=300) {
    try {
        await redisClient.set(key, data, {ex: ttl});
        return true;
    } catch(error) {
        console.error("Redis SET CACHE error: ", error.message);
        return false;
    }
}

// delete cache dara
async function deleteCache(key) {
    try {
        await redisClient.del(key);
    } catch(error) {
        console.error("Redis DELETE CACHE error: ", error.message);
    }
}

module.exports = {getCache, setCache, deleteCache};