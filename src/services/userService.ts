import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { CACHE_KEYS, SECURITY } from '../constants/cache';
import redisAdapter from '../infrastructure/RedisAdapter';
import type { ICacheService } from '../interfaces/ICacheService';
import type { IUserRepository } from '../interfaces/IUserRepository';
import type { User, UserResponse } from '../types/models';

class UserRepo implements IUserRepository {
  constructor(private cache: ICacheService) {}

  async createUser(
    email: string,
    password: string,
    role: 'admin' | 'user' = 'user',
  ): Promise<UserResponse> {
    const existingUserId = await this.cache.get(`${CACHE_KEYS.EMAIL_INDEX}${email}`);
    if (existingUserId) {
      throw new Error('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, SECURITY.BCRYPT_SALT_ROUNDS);

    const user: User = {
      id: randomUUID(),
      email,
      password: hashedPassword,
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.cache.set(`${CACHE_KEYS.USER_PREFIX}${user.id}`, JSON.stringify(user));
    await this.cache.set(`${CACHE_KEYS.EMAIL_INDEX}${email}`, user.id);

    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    const userData = await this.cache.get(`${CACHE_KEYS.USER_PREFIX}${id}`);
    if (!userData) return null;
    return JSON.parse(userData) as User;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const userId = await this.cache.get(`${CACHE_KEYS.EMAIL_INDEX}${email}`);
    if (!userId) return null;
    return this.getUserById(userId);
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}

export default new UserRepo(redisAdapter);
