import { type Request, type Response, Router } from 'express';
import { validateBody } from '../../middleware/validation';
import authService from '../../services/authService';
import userService from '../../services/userService';
import { getErrorMessage } from '../../utils/errorHelpers';
import { RegisterSchema } from '../../validators/schemas';

const router = Router();

router.post('/register', validateBody(RegisterSchema), async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;

    let userRole: 'admin' | 'user' = 'user';
    const isAdmin = role === 'admin';
    if (isAdmin) {
      const authHeader = req.headers.authorization;
      if (authHeader) {
        const token = authHeader.split(' ')[1];
        const payload = authService.verifyToken(token);
        if (payload && payload.role === 'admin') {
          userRole = 'admin';
        }
      }
    }

    const user = await userService.createUser(email, password, userRole);
    const payload = { userId: user.id, email: user.email, role: user.role };
    const token = authService.generateToken(payload);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      message: 'User registered successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Email already exists') {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }
    res.status(500).json({
      success: false,
      message: getErrorMessage(error) || 'Registration failed',
    });
  }
});

export default router;
