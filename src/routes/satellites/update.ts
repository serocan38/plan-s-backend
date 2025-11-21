import type { Request, Response } from 'express';
import { Router } from 'express';
import { NotFoundError, ValidationError } from '../../errors/AppErrors';
import { authenticateToken, requireAdmin } from '../../middleware/auth';
import { validateBody } from '../../middleware/validation';
import satelliteRepository from '../../repositories/SatelliteRepository';
import { UpdateSatelliteSchema } from '../../validators/schemas';

const router = Router();

let broadcastFn: ((event: string, data: unknown) => void) | null = null;

export function setBroadcastFunction(fn: (event: string, data: unknown) => void) {
  broadcastFn = fn;
}

router.put(
  '/:id',
  authenticateToken,
  requireAdmin,
  validateBody(UpdateSatelliteSchema),
  async (req: Request, res: Response) => {
    const { name } = req.body;

    if (!name) {
      throw new ValidationError('Name is required');
    }

    const existing = await satelliteRepository.getById(req.params.id);

    if (!existing) {
      throw new NotFoundError('Satellite not found');
    }

    const updatedSatellite = await satelliteRepository.update(req.params.id, {
      name,
    });

    if (!updatedSatellite) {
      throw new NotFoundError('Satellite update failed');
    }

    if (broadcastFn) {
      broadcastFn('satellite:updated', updatedSatellite);
    }

    res.json(updatedSatellite);
  },
);

router.delete('/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  const satellite = await satelliteRepository.getById(req.params.id);

  if (!satellite) {
    throw new NotFoundError('Satellite not found');
  }

  const deleted = await satelliteRepository.delete(req.params.id);

  if (!deleted) {
    throw new NotFoundError('Satellite not found');
  }

  if (broadcastFn) {
    broadcastFn('satellite:deleted', req.params.id);
  }

  res.status(204).send();
});

export default router;
