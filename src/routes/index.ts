import { Router } from 'express';

import loginRouter from './auth/login';
import logoutRouter from './auth/logout';
import meRouter from './auth/me';
import registerRouter from './auth/register';

import catalogListRouter from './catalog/list';

import passesNextRouter from './passes/next';
import passesPositionRouter from './passes/position';
import passesPredictRouter from './passes/predict';

import satellitesCreateRouter from './satellites/create';
import satellitesListRouter from './satellites/list';
import satellitesTleRouter from './satellites/tle';
import satellitesUpdateRouter from './satellites/update';

const router: Router = Router();

router.use('/auth', loginRouter);
router.use('/auth', logoutRouter);
router.use('/auth', meRouter);
router.use('/auth', registerRouter);

router.use('/catalog', catalogListRouter);

router.use('/passes', passesPredictRouter);
router.use('/passes', passesNextRouter);
router.use('/passes', passesPositionRouter);

router.use('/satellites', satellitesListRouter);
router.use('/satellites', satellitesCreateRouter);
router.use('/satellites', satellitesUpdateRouter);
router.use('/satellites', satellitesTleRouter);

export default router;
