import type { BattlePokemon } from '../src/types/battle';
import { BattleCalculatorService } from '../src/services/battleCalculatorService';

const createPokemon = (overrides: Partial<BattlePokemon> = {}): BattlePokemon => ({
  id: 1,
  name: 'Charmander',
  type: ['Fire'],
  height: '0.61 m',
  weight: '8.5 kg',
  multipliers: [1.65],
  weaknesses: ['Water', 'Ground', 'Rock'],
  next_evolution: [
    {
      num: '005',
      name: 'Charmeleon'
    }
  ],
  ...overrides
});

describe('BattleCalculatorService', () => {
  const service = new BattleCalculatorService();

  it('returns a detailed score breakdown for an attacker against an opponent', () => {
    const attacker = createPokemon({
      type: ['Fire'],
      multipliers: [1.5, 2],
      weaknesses: ['Water'],
      prev_evolution: [
        {
          num: '004',
          name: 'Charmander'
        }
      ],
      next_evolution: [
        {
          num: '006',
          name: 'Charizard'
        }
      ]
    });
    const opponent = createPokemon({
      id: 7,
      name: 'Squirtle',
      type: ['Water'],
      weaknesses: ['Electric', 'Grass', 'Fire']
    });

    const result = service.calculatePower(attacker, opponent);

    expect(result).toEqual({
      attacker: {
        id: 1,
        name: 'Charmander',
        types: ['Fire']
      },
      opponent: {
        id: 7,
        name: 'Squirtle',
        types: ['Water']
      },
      baseScore: {
        weightKg: 8.5,
        heightMeters: 0.61,
        weightScore: 17,
        heightScore: 12.2,
        total: 29.2
      },
      multiplierBonus: {
        multipliers: [1.5, 2],
        multiplierSum: 3.5,
        total: 52.5
      },
      evolutionBonus: {
        stage: 'middle',
        total: 25
      },
      typeAdvantage: {
        matchedTypes: ['Fire'],
        total: 30
      },
      typeResistance: {
        matchedTypes: ['Water'],
        total: -15
      },
      finalPower: 121.7
    });
  });

  it('uses a zero multiplier bonus when multipliers are null', () => {
    const attacker = createPokemon({
      multipliers: null,
      next_evolution: undefined
    });
    const opponent = createPokemon({
      id: 2,
      name: 'Bulbasaur',
      type: ['Grass'],
      weaknesses: []
    });

    const result = service.calculatePower(attacker, opponent);

    expect(result.multiplierBonus).toEqual({
      multipliers: null,
      multiplierSum: 0,
      total: 0
    });
    expect(result.evolutionBonus).toEqual({
      stage: 'final',
      total: 50
    });
  });

  it('applies no evolution bonus for base evolution Pokemon', () => {
    const attacker = createPokemon({
      prev_evolution: undefined,
      next_evolution: [
        {
          num: '005',
          name: 'Charmeleon'
        }
      ]
    });
    const opponent = createPokemon({
      id: 2,
      name: 'Pidgey',
      type: ['Normal', 'Flying'],
      weaknesses: []
    });

    const result = service.calculatePower(attacker, opponent);

    expect(result.evolutionBonus).toEqual({
      stage: 'base',
      total: 0
    });
  });

  it('calculates type advantage case-insensitively', () => {
    const attacker = createPokemon({
      type: ['electric'],
      weaknesses: []
    });
    const opponent = createPokemon({
      id: 7,
      name: 'Squirtle',
      type: ['Water'],
      weaknesses: ['Electric', 'Grass']
    });

    const result = service.calculatePower(attacker, opponent);

    expect(result.typeAdvantage).toEqual({
      matchedTypes: ['electric'],
      total: 30
    });
  });

  it('throws when height or weight cannot be parsed', () => {
    const attacker = createPokemon({
      weight: 'unknown'
    });
    const opponent = createPokemon({
      id: 2,
      name: 'Pidgey',
      type: ['Normal'],
      weaknesses: []
    });

    expect(() => service.calculatePower(attacker, opponent)).toThrow(
      'Pokemon weight must start with a numeric value'
    );
  });
});
