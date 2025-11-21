import type { Request, Response } from 'express';
import { Router } from 'express';
import { GlobalConfig } from '../../config/globalConfig';
import { authenticateToken } from '../../middleware/auth';
import { validateBody } from '../../middleware/validation';
import passService from '../../services/passService';
import { spaceTrackTLEService } from '../../services/spacetrack';
import { PositionSchema } from '../../validators/schemas';

const router = Router();

router.post(
  '/position',
  authenticateToken,
  validateBody(PositionSchema),
  async (req: Request, res: Response) => {
    try {
      const { noradId, tle, time } = req.body;

      let tleData = tle;
      if (!tleData || !tleData.line1 || !tleData.line2) {
        tleData = await spaceTrackTLEService.getTLEByNoradId(
          noradId,
          GlobalConfig.spaceTrack.username,
          GlobalConfig.spaceTrack.password,
        );
      }

      const targetTime = time ? new Date(time) : new Date();

      const position = await passService.getCurrentPosition(
        tleData.line1,
        tleData.line2,
        targetTime,
      );

      if (!position) {
        return res.status(500).json({ error: 'Failed to calculate position' });
      }

      res.json({
        noradId,
        time: targetTime.toISOString(),
        position,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to calculate position',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
);

export default router;
