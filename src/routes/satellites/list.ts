import type { Request, Response } from 'express';
import { Router } from 'express';
import { NotFoundError } from '../../errors/AppErrors';
import { authenticateToken } from '../../middleware/auth';
import satelliteRepository from '../../repositories/SatelliteRepository';

const router = Router();

router.get('/', authenticateToken, async (_req: Request, res: Response) => {
  const satellites = await satelliteRepository.getAll();
  res.json({ satellites });
});

router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  const satellite = await satelliteRepository.getById(req.params.id);
  if (!satellite) {
    throw new NotFoundError('Satellite not found');
  }
  res.json(satellite);
});

export default router;
