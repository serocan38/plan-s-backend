import type { Request, Response } from 'express';
import { Router } from 'express';
import { GlobalConfig } from '../../config/globalConfig';
import { authenticateToken } from '../../middleware/auth';
import { validateBody } from '../../middleware/validation';
import passService from '../../services/passService';
import { spaceTrackTLEService } from '../../services/spacetrack';
import { NextPassSchema } from '../../validators/schemas';

const router = Router();

router.post(
  '/next',
  authenticateToken,
  validateBody(NextPassSchema),
  async (req: Request, res: Response) => {
    try {
      const {
        noradId,
        tle,
        groundLocation,
        startTime,
        minElevation = 10,
        searchHours = 48,
      } = req.body;

      const location = {
        latitude: groundLocation.latitude,
        longitude: groundLocation.longitude,
        altitude: groundLocation.altitude || 0,
      };

      let tleData = tle;
      if (!tleData || !tleData.line1 || !tleData.line2) {
        tleData = await spaceTrackTLEService.getTLEByNoradId(
          noradId,
          GlobalConfig.spaceTrack.username,
          GlobalConfig.spaceTrack.password,
        );
      }

      const start = startTime ? new Date(startTime) : new Date();

      const pass = await passService.predictNextPass(
        tleData.line1,
        tleData.line2,
        location,
        start,
        minElevation,
        searchHours,
      );

      if (!pass) {
        return res.json({
          noradId,
          groundLocation: location,
          startTime: start.toISOString(),
          minElevation,
          pass: null,
          message: 'No pass found in the search window',
        });
      }

      res.json({
        noradId,
        groundLocation: location,
        startTime: start.toISOString(),
        minElevation,
        pass,
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to predict next pass',
        details: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
);

export default router;
