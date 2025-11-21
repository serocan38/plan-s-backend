import type { Request, Response } from 'express';
import { Router } from 'express';
import { authenticateToken } from '../../middleware/auth';
import spaceTrackCatalogRepository from '../../repositories/SpaceTrackCatalogRepository';

const router = Router();

/**
 * GET /api/catalog
 * Get all satellites from Space-Track catalog (for dropdown)
 */
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    let satellites: Awaited<ReturnType<typeof spaceTrackCatalogRepository.getAll>>;
    if (search && typeof search === 'string') {
      satellites = await spaceTrackCatalogRepository.searchByName(search);
    } else {
      satellites = await spaceTrackCatalogRepository.getAll();
    }

    res.json({
      success: true,
      count: satellites.length,
      satellites,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: 'Failed to get catalog satellites',
    });
  }
});

/**
 * GET /api/catalog/:noradId
 * Get specific satellite from catalog by NORAD ID
 */
router.get('/:noradId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { noradId } = req.params;
    const satellite = await spaceTrackCatalogRepository.getByNoradId(noradId);

    if (!satellite) {
      return res.status(404).json({
        success: false,
        error: 'Satellite not found in catalog',
      });
    }

    res.json({
      success: true,
      satellite,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: 'Failed to get catalog satellite',
    });
  }
});

export default router;
