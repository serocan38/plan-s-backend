import { type Request, type Response, Router } from 'express';
import { validateBody } from '../../middleware/validation';
import authService from '../../services/authService';
import redisService from '../../services/redisService';
import userService from '../../services/userService';
import { getErrorMessage } from '../../utils/errorHelpers';
import { LoginSchema } from '../../validators/schemas';

const router = Router();

router.post('/login', validateBody(LoginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await userService.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isValidPassword = await userService.verifyPassword(user, password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const payload = { userId: user.id, email: user.email, role: user.role };
    const token = authService.generateToken(payload);

    const sessionId = await redisService.createAuthSession({
      userId: user.id,
      email: user.email,
      role: user.role,
      createdAt: Date.now(),
    });

    res.cookie('auth_token', sessionId, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      message: 'Login successful',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getErrorMessage(error) || 'Login failed',
    });
  }
});

export default router;
