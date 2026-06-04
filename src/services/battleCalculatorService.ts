import type {
  BattlePokemon,
  BattlePowerBreakdown,
  EvolutionStage
} from '../types/battle';

const TYPE_ADVANTAGE_BONUS = 30;
const TYPE_RESISTANCE_PENALTY = -15;

export class BattleCalculatorService {
  calculatePower(attacker: BattlePokemon, opponent: BattlePokemon): BattlePowerBreakdown {
    const weightKg = this.parseMeasuredValue(attacker.weight, 'weight');
    const heightMeters = this.parseMeasuredValue(attacker.height, 'height');

    const weightScore = this.roundScore(weightKg * 2);
    const heightScore = this.roundScore(heightMeters * 20);
    const baseScoreTotal = this.roundScore(weightScore + heightScore);

    const multiplierSum = attacker.multipliers?.reduce((sum, multiplier) => sum + multiplier, 0) ?? 0;
    const multiplierBonusTotal = this.roundScore(multiplierSum * 15);

    const evolutionStage = this.getEvolutionStage(attacker);
    const evolutionBonusTotal = this.getEvolutionBonus(evolutionStage);

    const advantageMatches = this.findMatches(attacker.type, opponent.weaknesses);
    const typeAdvantageTotal = advantageMatches.length > 0 ? TYPE_ADVANTAGE_BONUS : 0;

    const resistanceMatches = this.findMatches(opponent.type, attacker.weaknesses);
    const typeResistanceTotal = resistanceMatches.length > 0 ? TYPE_RESISTANCE_PENALTY : 0;

    const finalPower = this.roundScore(
      baseScoreTotal +
        multiplierBonusTotal +
        evolutionBonusTotal +
        typeAdvantageTotal +
        typeResistanceTotal
    );

    return {
      attacker: {
        id: attacker.id,
        name: attacker.name,
        types: attacker.type
      },
      opponent: {
        id: opponent.id,
        name: opponent.name,
        types: opponent.type
      },
      baseScore: {
        weightKg,
        heightMeters,
        weightScore,
        heightScore,
        total: baseScoreTotal
      },
      multiplierBonus: {
        multipliers: attacker.multipliers,
        multiplierSum,
        total: multiplierBonusTotal
      },
      evolutionBonus: {
        stage: evolutionStage,
        total: evolutionBonusTotal
      },
      typeAdvantage: {
        matchedTypes: advantageMatches,
        total: typeAdvantageTotal
      },
      typeResistance: {
        matchedTypes: resistanceMatches,
        total: typeResistanceTotal
      },
      finalPower
    };
  }

  private parseMeasuredValue(value: string, label: 'height' | 'weight'): number {
    const parsed = Number.parseFloat(value);

    if (!Number.isFinite(parsed)) {
      throw new Error(`Pokemon ${label} must start with a numeric value`);
    }

    return parsed;
  }

  private roundScore(value: number): number {
    return Number(value.toFixed(2));
  }

  private getEvolutionStage(pokemon: BattlePokemon): EvolutionStage {
    const hasPreviousEvolution = Boolean(pokemon.prev_evolution?.length);
    const hasNextEvolution = Boolean(pokemon.next_evolution?.length);

    if (hasPreviousEvolution && hasNextEvolution) {
      return 'middle';
    }

    if (!hasNextEvolution) {
      return 'final';
    }

    return 'base';
  }

  private getEvolutionBonus(stage: EvolutionStage): number {
    if (stage === 'final') {
      return 50;
    }

    if (stage === 'middle') {
      return 25;
    }

    return 0;
  }

  private findMatches(sourceTypes: string[], targetTypes: string[]): string[] {
    const normalizedTargets = new Set(targetTypes.map((type) => type.toLowerCase()));

    return sourceTypes.filter((type) => normalizedTargets.has(type.toLowerCase()));
  }
}

export const battleCalculatorService = new BattleCalculatorService();
