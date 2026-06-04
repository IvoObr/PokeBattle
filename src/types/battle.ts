import type { Pokemon } from '../models/pokemon.model';

export type EvolutionStage = 'base' | 'middle' | 'final';

export interface BattleBaseScoreBreakdown {
  weightKg: number;
  heightMeters: number;
  weightScore: number;
  heightScore: number;
  total: number;
}

export interface BattleMultiplierBreakdown {
  multipliers: number[] | null;
  multiplierSum: number;
  total: number;
}

export interface BattleEvolutionBreakdown {
  stage: EvolutionStage;
  total: number;
}

export interface BattleTypeModifierBreakdown {
  matchedTypes: string[];
  total: number;
}

export interface BattlePowerBreakdown {
  attacker: {
    id: number;
    name: string;
    types: string[];
  };
  opponent: {
    id: number;
    name: string;
    types: string[];
  };
  baseScore: BattleBaseScoreBreakdown;
  multiplierBonus: BattleMultiplierBreakdown;
  evolutionBonus: BattleEvolutionBreakdown;
  typeAdvantage: BattleTypeModifierBreakdown;
  typeResistance: BattleTypeModifierBreakdown;
  finalPower: number;
}

export interface BattlePokemonSummary {
  id: number;
  name: string;
  types: string[];
}

export interface BattleResult {
  winner: BattlePokemonSummary;
  loser: BattlePokemonSummary;
  winnerScore: number;
  loserScore: number;
  battleLog: string[];
}

export type BattleTeam = 'A' | 'B';

export interface TeamBattleRound {
  round: number;
  pokemonA: BattlePokemonSummary;
  pokemonB: BattlePokemonSummary;
  winner: BattlePokemonSummary;
  loser: BattlePokemonSummary;
  winnerTeam: BattleTeam;
  loserTeam: BattleTeam;
  winnerScore: number;
  loserScore: number;
  battleLog: string[];
}

export interface TeamBattleResult {
  winnerTeam: BattleTeam;
  survivingPokemon: BattlePokemonSummary[];
  rounds: TeamBattleRound[];
  battleLog: string[];
}

export type BattlePokemon = Pick<
  Pokemon,
  | 'id'
  | 'name'
  | 'type'
  | 'height'
  | 'weight'
  | 'multipliers'
  | 'weaknesses'
  | 'prev_evolution'
  | 'next_evolution'
>;
