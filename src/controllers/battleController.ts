import type { Request, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';

import { battleService } from '../services/battleService';
import type { BattleRequestBody } from '../types/battle.schema';

export const createBattle = async (
  req: Request<ParamsDictionary, unknown, BattleRequestBody>,
  res: Response
): Promise<void> => {
  const result = await battleService.createBattle({
    teamA: req.body.teamA,
    teamB: req.body.teamB
  });

  res.status(200).json(result);
};
