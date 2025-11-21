import jwt, { type SignOptions } from 'jsonwebtoken';
import { GlobalConfig } from '../config/globalConfig';
import { SECURITY } from '../constants/cache';
import type { IAuthService } from '../interfaces/IAuthService';
import type { JWTPayload } from '../types/jwt';

class Auth implements IAuthService {
  private readonly JWT_SECRET: string;
  private readonly JWT_EXPIRES_IN: string;

  constructor() {
    this.JWT_SECRET = GlobalConfig.jwt.secret;
    this.JWT_EXPIRES_IN = GlobalConfig.jwt.expiresIn;

    if (this.JWT_SECRET === SECURITY.JWT_DEFAULT_SECRET) {
      console.warn('Using default JWT secret');
    }
  }

  generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    } as SignOptions);
  }

  verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JWTPayload;
    } catch {
      return null;
    }
  }
}

export default new Auth();
