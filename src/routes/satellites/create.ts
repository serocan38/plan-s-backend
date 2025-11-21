import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import { Router } from 'express';
import type { Server } from 'socket.io';
import { GlobalConfig } from '../../config/globalConfig';
import { AuthenticationError, ConflictError } from '../../errors/AppErrors';
import { authenticateToken, requireAdmin } from '../../middleware/auth';
import { validateBody } from '../../middleware/validation';
import satelliteRepository from '../../repositories/SatelliteRepository';
import spaceTrackCatalogRepository from '../../repositories/SpaceTrackCatalogRepository';
import { spaceTrackTLEService } from '../../services/spacetrack';
import type { Satellite } from '../../types/models';
import { CreateSatelliteSchema } from '../../validators/schemas';
import { setBroadcastFunction as setTleBroadcast } from './tle';
import { setBroadcastFunction } from './update';

let io: Server | null = null;

function broadcastSatelliteUpdate(event: string, data: unknown) {
  if (io) {
    io.to('satellites').emit(event, data);
  }
}

export function setSatelliteIO(ioInstance: Server) {
  io = ioInstance;
  setBroadcastFunction(broadcastSatelliteUpdate);
  setTleBroadcast(broadcastSatelliteUpdate);
}

const router = Router();

router.post(
  '/',
  authenticateToken,
  requireAdmin,
  validateBody(CreateSatelliteSchema),
  async (req: Request, res: Response) => {
    const { noradId, name, tle } = req.body;

    if (!req.user) {
      throw new AuthenticationError();
    }

    if (await satelliteRepository.exists(noradId)) {
      throw new ConflictError('NORAD ID already exists');
    }

    let satelliteTLE = tle;

    if (!tle || !tle.line1 || !tle.line2) {
      const catalogSatellite = await spaceTrackCatalogRepository.getByNoradId(noradId);

      if (catalogSatellite?.tle.line1 && catalogSatellite.tle.line2) {
        satelliteTLE = catalogSatellite.tle;
      } else {
        try {
          satelliteTLE = await spaceTrackTLEService.getTLEByNoradId(
            noradId,
            GlobalConfig.spaceTrack.username,
            GlobalConfig.spaceTrack.password,
          );
        } catch {
          satelliteTLE = {
            line1: '',
            line2: '',
            epoch: new Date().toISOString(),
          };
        }
      }
    }

    const newSatellite: Satellite = {
      id: randomUUID(),
      noradId,
      name,
      tle: satelliteTLE,
      userId: req.user.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await satelliteRepository.add(newSatellite);

    broadcastSatelliteUpdate('satellite:updated', newSatellite);

    res.status(201).json(newSatellite);
  },
);

export default router;
