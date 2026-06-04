import { z } from 'zod';

const pokemonNameSchema = z.string().trim().min(1, {
  message: 'Pokemon name must be a non-empty string'
});

const teamSchema = (field: 'teamA' | 'teamB') =>
  z
    .array(pokemonNameSchema, {
      message: `${field} must be an array of Pokemon names`
    })
    .min(1, {
      message: `${field} must include at least 1 Pokemon`
    })
    .max(6, {
      message: `${field} must include no more than 6 Pokemon`
    });

export const battleRequestSchema = z.object({
  teamA: teamSchema('teamA'),
  teamB: teamSchema('teamB')
});

export type BattleRequestBody = z.infer<typeof battleRequestSchema>;
