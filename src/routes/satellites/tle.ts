import type { Request, Response } from 'express';
import { Router } from 'express';
import { GlobalConfig } from '../../config/globalConfig';
import { ExternalServiceError, NotFoundError } from '../../errors/AppErrors';
import { authenticateToken, requireAdmin } from '../../middleware/auth';
import satelliteRepository from '../../repositories/SatelliteRepository';
import { spaceTrackTLEService } from '../../services/spacetrack';

const router = Router();

let broadcastFn: ((event: string, data: unknown) => void) | null = null;

export function setBroadcastFunction(fn: (event: string, data: unknown) => void) {
  broadcastFn = fn;
}

router.post(
  '/:id/refresh',
  authenticateToken,
  requireAdmin,
  async (req: Request, res: Response) => {
    const satellite = await satelliteRepository.getById(req.params.id);

    if (!satellite) {
      throw new NotFoundError('Satellite not found');
    }

    try {
      const updatedTLE = await spaceTrackTLEService.getTLEByNoradId(
        satellite.noradId,
        GlobalConfig.spaceTrack.username,
        GlobalConfig.spaceTrack.password,
      );

      const updatedSatellite = await satelliteRepository.update(req.params.id, {
        tle: updatedTLE,
      });

      if (!updatedSatellite) {
        throw new NotFoundError('Satellite not found during update');
      }

      if (broadcastFn) {
        broadcastFn('satellite:updated', updatedSatellite);
      }

      res.json(updatedSatellite);
    } catch (error) {
      throw new ExternalServiceError(
        `Failed to refresh TLE from Space-Track: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'TLE_REFRESH_FAILED',
      );
    }
  },
);

export default router;
