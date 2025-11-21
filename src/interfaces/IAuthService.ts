import type { JWTPayload } from '../types/jwt';

export interface IAuthService {
  generateToken(payload: JWTPayload): string;
  verifyToken(token: string): JWTPayload | null;
}
