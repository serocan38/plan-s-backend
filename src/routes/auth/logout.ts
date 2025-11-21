import { type Request, type Response, Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import redisService from '../../services/redisService';

const router = Router();

router.post('/logout', authenticateToken, async (req: Request, res: Response) => {
  const sessionId = req.cookies?.auth_token;

  if (sessionId) {
    await redisService.deleteAuthSession(sessionId);
  }

  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
  });

  res.json({
    success: true,
    message: 'Logout successful',
  });
});

export default router;
