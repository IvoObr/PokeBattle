import { BattleEngineService } from '../src/services/battleEngineService';
import type { BattlePokemon } from '../src/types/battle';

const createPokemon = (overrides: Partial<BattlePokemon> = {}): BattlePokemon => ({
  id: 1,
  name: 'Charizard',
  type: ['Fire', 'Flying'],
  height: '1.70 m',
  weight: '90.5 kg',
  multipliers: null,
  weaknesses: ['Water', 'Electric', 'Rock'],
  prev_evolution: [
    {
      num: '004',
      name: 'Charmander'
    },
    {
      num: '005',
      name: 'Charmeleon'
    }
  ],
  ...overrides
});

describe('BattleEngineService', () => {
  const service = new BattleEngineService();

  it('calculates both power scores and returns winner, loser, scores, and battle log', () => {
    const pokemonA = createPokemon();
    const pokemonB = createPokemon({
      id: 2,
      name: 'Bulbasaur',
      type: ['Grass', 'Poison'],
      height: '0.71 m',
      weight: '6.9 kg',
      multipliers: [1.58],
      weaknesses: ['Fire', 'Ice', 'Flying', 'Psychic'],
      next_evolution: [
        {
          num: '002',
          name: 'Ivysaur'
        }
      ]
    });

    const result = service.battle(pokemonA, pokemonB);

    expect(result).toEqual({
      winner: {
        id: 1,
        name: 'Charizard',
        types: ['Fire', 'Flying']
      },
      loser: {
        id: 2,
        name: 'Bulbasaur',
        types: ['Grass', 'Poison']
      },
      winnerScore: 295,
      loserScore: 61.7,
      battleLog: [
        'Charizard: base score 215, multiplier bonus 0, evolution bonus 50, type advantage 30 from Fire, Flying, final score 295.',
        'Bulbasaur: base score 28, multiplier bonus 23.7, evolution bonus 25, type advantage 0, final score 61.7.',
        'Winner: Charizard wins with 295 power.'
      ]
    });
  });

  it('uses Pokemon A as the deterministic winner when scores tie', () => {
    const pokemonA = createPokemon({
      id: 10,
      name: 'Alpha',
      type: ['Normal'],
      height: '1.00 m',
      weight: '10.0 kg',
      weaknesses: [],
      multipliers: null
    });
    const pokemonB = createPokemon({
      id: 11,
      name: 'Beta',
      type: ['Normal'],
      height: '1.00 m',
      weight: '10.0 kg',
      weaknesses: [],
      multipliers: null
    });

    const result = service.battle(pokemonA, pokemonB);

    expect(result.winner.name).toBe('Alpha');
    expect(result.loser.name).toBe('Beta');
    expect(result.winnerScore).toBe(90);
    expect(result.loserScore).toBe(90);
    expect(result.battleLog.at(-1)).toBe(
      'Winner: Alpha wins with 90 power. Tie resolved in favor of the first Pokemon.'
    );
  });

  it('determines Pokemon B as winner when Pokemon B has the higher score', () => {
    const pokemonA = createPokemon({
      id: 10,
      name: 'Weedle',
      type: ['Bug'],
      height: '0.30 m',
      weight: '3.2 kg',
      weaknesses: ['Fire', 'Flying', 'Rock'],
      multipliers: null,
      prev_evolution: undefined,
      next_evolution: [
        {
          num: '014',
          name: 'Kakuna'
        }
      ]
    });
    const pokemonB = createPokemon({
      id: 11,
      name: 'Blastoise',
      type: ['Water'],
      height: '1.60 m',
      weight: '85.5 kg',
      weaknesses: ['Electric', 'Grass'],
      multipliers: null,
      prev_evolution: [
        {
          num: '007',
          name: 'Squirtle'
        },
        {
          num: '008',
          name: 'Wartortle'
        }
      ],
      next_evolution: undefined
    });

    const result = service.battle(pokemonA, pokemonB);

    expect(result.winner).toEqual({
      id: 11,
      name: 'Blastoise',
      types: ['Water']
    });
    expect(result.loser.name).toBe('Weedle');
    expect(result.winnerScore).toBeGreaterThan(result.loserScore);
    expect(result.battleLog.at(-1)).toBe('Winner: Blastoise wins with 253 power.');
  });

  it('runs team battles sequentially until one team is empty', () => {
    const teamA = [
      createPokemon({
        id: 1,
        name: 'Bulbasaur',
        type: ['Grass'],
        height: '0.70 m',
        weight: '6.9 kg',
        multipliers: null,
        weaknesses: ['Fire'],
        prev_evolution: undefined,
        next_evolution: [
          {
            num: '002',
            name: 'Ivysaur'
          }
        ]
      }),
      createPokemon({
        id: 2,
        name: 'Charizard',
        type: ['Fire', 'Flying'],
        height: '1.70 m',
        weight: '90.5 kg',
        multipliers: null,
        weaknesses: ['Water', 'Electric', 'Rock']
      })
    ];
    const teamB = [
      createPokemon({
        id: 3,
        name: 'Squirtle',
        type: ['Water'],
        height: '0.50 m',
        weight: '9.0 kg',
        multipliers: null,
        weaknesses: ['Grass'],
        prev_evolution: undefined,
        next_evolution: undefined
      }),
      createPokemon({
        id: 4,
        name: 'Caterpie',
        type: ['Bug'],
        height: '0.30 m',
        weight: '2.9 kg',
        multipliers: null,
        weaknesses: ['Fire', 'Flying', 'Rock'],
        prev_evolution: undefined,
        next_evolution: undefined
      })
    ];

    const result = service.teamBattle(teamA, teamB);

    expect(result.winnerTeam).toBe('A');
    expect(result.survivingPokemon).toEqual([
      {
        id: 2,
        name: 'Charizard',
        types: ['Fire', 'Flying']
      }
    ]);
    expect(result.rounds).toHaveLength(3);
    expect(result.rounds.map((round) => round.winner.name)).toEqual([
      'Squirtle',
      'Charizard',
      'Charizard'
    ]);
    expect(result.battleLog).toEqual(
      expect.arrayContaining([
        'Round 1: Team A Bulbasaur vs Team B Squirtle.',
        'Round 2: Team A Charizard vs Team B Squirtle.',
        'Round 3: Team A Charizard vs Team B Caterpie.',
        'Team A wins with 1 Pokemon remaining.'
      ])
    );
  });

  it('rejects team battles with an empty team', () => {
    expect(() => service.teamBattle([], [createPokemon()])).toThrow(
      'Both teams must include at least one Pokemon'
    );
  });
});
