import type { NextFunction, Request, Response } from 'express';
import authService from '../services/authService';
import redisService from '../services/redisService';
import type { JWTPayload } from '../types/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];

      if (!token) {
        return res.status(401).json({ error: 'Access token required' });
      }

      const payload = authService.verifyToken(token);
      if (!payload) {
        return res.status(403).json({ error: 'Invalid or expired token' });
      }

      req.user = payload;
      return next();
    }

    if (req.cookies?.auth_token) {
      const sessionId = req.cookies.auth_token;
      const session = await redisService.getAuthSession(sessionId);

      if (!session) {
        return res.status(401).json({ error: 'Invalid or expired session' });
      }

      req.user = {
        userId: session.userId,
        email: session.email,
        role: session.role as 'admin' | 'user',
      };
      return next();
    }

    return res.status(401).json({ error: 'Authentication required' });
  } catch (_error) {
    return res.status(500).json({ error: 'Authentication error' });
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
};
