import type { User, UserResponse } from '../types/models';

export interface IUserRepository {
  createUser(email: string, password: string, role?: 'admin' | 'user'): Promise<UserResponse>;
  getUserById(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  verifyPassword(user: User, password: string): Promise<boolean>;
}
