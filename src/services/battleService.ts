import { battleEngineService, type BattleEngineService } from './battleEngineService';
import {
  pokemonRepository,
  type PokemonRepositoryContract
} from '../repositories/pokemon.repository';
import type { BattlePokemon, BattleTeam, TeamBattleRound } from '../types/battle';
import type { BattleRequestBody } from '../types/battle.schema';
import { NotFoundError } from '../utils/appError';

export interface CreateBattleResponse {
  winnerTeam: BattleTeam;
  rounds: TeamBattleRound[];
  battleLog: string[];
}

export class BattleService {
  constructor(
    private readonly repository: PokemonRepositoryContract = pokemonRepository,
    private readonly engineService: BattleEngineService = battleEngineService
  ) {}

  async createBattle(request: BattleRequestBody): Promise<CreateBattleResponse> {
    const uniqueNames = [...new Set([...request.teamA, ...request.teamB])];
    const pokemon = await this.repository.findManyByNames(uniqueNames);
    const pokemonByName = new Map(pokemon.map((entry) => [entry.name, entry]));
    const missingNames = uniqueNames.filter((name) => !pokemonByName.has(name));

    if (missingNames.length > 0) {
      throw new NotFoundError(`Pokemon not found: ${missingNames.join(', ')}`);
    }

    const teamA = this.resolveTeam(request.teamA, pokemonByName);
    const teamB = this.resolveTeam(request.teamB, pokemonByName);
    const result = this.engineService.teamBattle(teamA, teamB);

    return {
      winnerTeam: result.winnerTeam,
      rounds: result.rounds,
      battleLog: result.battleLog
    };
  }

  private resolveTeam(names: string[], pokemonByName: Map<string, BattlePokemon>): BattlePokemon[] {
    return names.map((name) => {
      const pokemon = pokemonByName.get(name);

      if (!pokemon) {
        throw new NotFoundError(`Pokemon not found: ${name}`);
      }

      return pokemon;
    });
  }
}

export const battleService = new BattleService();
