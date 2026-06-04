import { BattleService } from '../src/services/battleService';
import type { PokemonRepositoryContract } from '../src/repositories/pokemon.repository';
import type { Pokemon } from '../src/models/pokemon.model';
import type { TeamBattleResult } from '../src/types/battle';
import type { BattleEngineService } from '../src/services/battleEngineService';

const createPokemon = (name: string, id: number): Pokemon => ({
  id,
  num: String(id).padStart(3, '0'),
  name,
  img: `https://example.com/${name}.png`,
  type: ['Normal'],
  height: '1.00 m',
  weight: '10.0 kg',
  candy: `${name} Candy`,
  egg: 'Not in Eggs',
  spawn_chance: 1,
  avg_spawns: 1,
  spawn_time: '00:00',
  multipliers: null,
  weaknesses: []
});

const createRepository = (pokemon: Pokemon[]): PokemonRepositoryContract => ({
  findById: jest.fn(),
  findByName: jest.fn(),
  findManyByIds: jest.fn(),
  findManyByNames: jest.fn(async () => pokemon)
});

const createEngine = (): BattleEngineService => {
  const engine = {
    teamBattle: jest.fn(
      (): TeamBattleResult => ({
        winnerTeam: 'A',
        survivingPokemon: [],
        rounds: [],
        battleLog: ['Team A wins.']
      })
    )
  };

  return engine as unknown as BattleEngineService;
};

describe('BattleService', () => {
  it('loads Pokemon by name and preserves requested team order', async () => {
    const pikachu = createPokemon('Pikachu', 25);
    const bulbasaur = createPokemon('Bulbasaur', 1);
    const charmander = createPokemon('Charmander', 4);
    const repository = createRepository([bulbasaur, charmander, pikachu]);
    const engine = createEngine();
    const service = new BattleService(repository, engine);

    const result = await service.createBattle({
      teamA: ['Pikachu', 'Bulbasaur'],
      teamB: ['Charmander']
    });

    expect(repository.findManyByNames).toHaveBeenCalledWith(['Pikachu', 'Bulbasaur', 'Charmander']);
    expect(engine.teamBattle).toHaveBeenCalledWith([pikachu, bulbasaur], [charmander]);
    expect(result).toEqual({
      winnerTeam: 'A',
      rounds: [],
      battleLog: ['Team A wins.']
    });
  });

  it('rejects missing Pokemon', async () => {
    const service = new BattleService(createRepository([createPokemon('Charmander', 4)]), createEngine());

    await expect(
      service.createBattle({
        teamA: ['Missingno'],
        teamB: ['Charmander']
      })
    ).rejects.toMatchObject({
      statusCode: 404,
      message: 'Pokemon not found: Missingno'
    });
  });
});
