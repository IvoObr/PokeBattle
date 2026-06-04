import { Router } from 'express';

import { createBattle } from '../controllers/battleController';
import { asyncHandler } from '../utils/asyncHandler';
import { validateBody } from '../middleware/validateRequest';
import { battleRequestSchema } from '../types/battle.schema';

const router = Router();

router.post('/', validateBody(battleRequestSchema), asyncHandler(createBattle));

export default router;
