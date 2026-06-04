import { Router } from 'express';

import battleRoutes from './battleRoutes';
import healthRoutes from './healthRoutes';

const router = Router();

router.use('/battle', battleRoutes);
router.use('/health', healthRoutes);

export default router;
