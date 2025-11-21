import dotenv from 'dotenv';
import Redis from 'ioredis';
import { GlobalConfig } from './globalConfig';

dotenv.config();

const redis = new Redis({
  host: GlobalConfig.redis.host,
  port: GlobalConfig.redis.port,
  password: GlobalConfig.redis.password,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('connect', () => {
  console.log('Connected to Redis server');
});

redis.on('error', () => {
  console.error('Redis connection error');
});

export default redis;
