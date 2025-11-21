import { type Request, type Response, Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import userService from '../../services/userService';
import { getErrorMessage } from '../../utils/errorHelpers';

const router = Router();

router.get('/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    const user = await userService.getUserById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getErrorMessage(error) || 'Failed to get user info',
    });
  }
});

export default router;
