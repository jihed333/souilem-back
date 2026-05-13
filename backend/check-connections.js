const { Client } = require('pg');
const Redis = require('ioredis');
require('dotenv').config();

async function checkConnections() {
  console.log("Checking connections...");

  // Check Redis
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  try {
    const redisPing = await redis.ping();
    console.log("Redis Ping:", redisPing);
  } catch (err) {
    console.error("Redis Error:", err.message);
  } finally {
    redis.disconnect();
  }

  // Check Database
  const pgClient = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false }
  });

  try {
    await pgClient.connect();
    const res = await pgClient.query('SELECT NOW()');
    console.log("Database Connection Successful:", res.rows[0]);
  } catch (err) {
    console.error("Database Error:", err.message);
  } finally {
    await pgClient.end();
  }
}

checkConnections();
