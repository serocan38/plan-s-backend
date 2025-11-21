import { randomUUID } from 'node:crypto';
import { CACHE_KEYS, CACHE_TTL } from '../constants/cache';
import redisAdapter from '../infrastructure/RedisAdapter';
import type { ICacheService } from '../interfaces/ICacheService';
import type { IAuthSessionData, ISessionService } from '../interfaces/ISessionService';

class RedisService implements ISessionService {
  constructor(private cache: ICacheService) {}

  generateSessionId(): string {
    return randomUUID();
  }

  async createAuthSession(sessionData: IAuthSessionData): Promise<string> {
    const sessionId = this.generateSessionId();
    const key = `${CACHE_KEYS.AUTH_SESSION_PREFIX}${sessionId}`;

    await this.cache.setex(key, CACHE_TTL.AUTH_SESSION, JSON.stringify(sessionData));

    return sessionId;
  }

  async getAuthSession(sessionId: string): Promise<IAuthSessionData | null> {
    const key = `${CACHE_KEYS.AUTH_SESSION_PREFIX}${sessionId}`;
    const data = await this.cache.get(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data) as IAuthSessionData;
  }

  async deleteAuthSession(sessionId: string): Promise<void> {
    const key = `${CACHE_KEYS.AUTH_SESSION_PREFIX}${sessionId}`;
    await this.cache.del(key);
  }

  async extendAuthSession(sessionId: string): Promise<void> {
    const key = `${CACHE_KEYS.AUTH_SESSION_PREFIX}${sessionId}`;
    await this.cache.expire(key, CACHE_TTL.AUTH_SESSION);
  }

  async getAllAuthSessions(): Promise<string[]> {
    const pattern = `${CACHE_KEYS.AUTH_SESSION_PREFIX}*`;
    return await this.cache.keys(pattern);
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
    const pattern = `${CACHE_KEYS.AUTH_SESSION_PREFIX}*`;
    const keys = await this.cache.keys(pattern);

    for (const key of keys) {
      const data = await this.cache.get(key);
      if (data) {
        const session = JSON.parse(data) as IAuthSessionData;
        if (session.userId === userId) {
          await this.cache.del(key);
        }
      }
    }
  }

  async clearAllSessions(): Promise<void> {
    const authKeys = await this.cache.keys(`${CACHE_KEYS.AUTH_SESSION_PREFIX}*`);

    if (authKeys.length > 0) {
      await this.cache.del(...authKeys);
    }
  }

  async getSessionStats(): Promise<{
    totalAuthSessions: number;
  }> {
    const authKeys = await this.cache.keys(`${CACHE_KEYS.AUTH_SESSION_PREFIX}*`);

    return {
      totalAuthSessions: authKeys.length,
    };
  }
}

export default new RedisService(redisAdapter);
