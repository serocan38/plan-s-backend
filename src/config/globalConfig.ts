import dotenv from 'dotenv';
import type { GlobalConfigType } from '../types/globalConfigType';

dotenv.config();

export const GlobalConfig: GlobalConfigType = {
  port: Number.parseInt(process.env.PORT || '3001', 10),
  nodeEnv: (process.env.NODE_ENV || 'development') as 'development' | 'production' | 'test',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3002').split(','),
  spaceTrack: {
    baseUrl: process.env.SPACETRACK_BASE_URL || 'https://www.space-track.org',
    username: process.env.SPACETRACK_USERNAME || '',
    password: process.env.SPACETRACK_PASSWORD || '',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'StK2EtL0X3LXX8vCSgX/Xtyjuwv+zX47zZqo9IsaqTk=',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number.parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
};
