import {
  battleCalculatorService,
  type BattleCalculatorService
} from './battleCalculatorService';
import type {
  BattlePokemon,
  BattlePokemonSummary,
  BattlePowerBreakdown,
  BattleResult,
  BattleTeam,
  TeamBattleResult,
  TeamBattleRound
} from '../types/battle';

export class BattleEngineService {
  constructor(private readonly calculatorService: BattleCalculatorService = battleCalculatorService) {}

  battle(pokemonA: BattlePokemon, pokemonB: BattlePokemon): BattleResult {
    const pokemonAPower = this.calculatorService.calculatePower(pokemonA, pokemonB);
    const pokemonBPower = this.calculatorService.calculatePower(pokemonB, pokemonA);
    const didPokemonAWin = pokemonAPower.finalPower >= pokemonBPower.finalPower;

    const winnerPower = didPokemonAWin ? pokemonAPower : pokemonBPower;
    const loserPower = didPokemonAWin ? pokemonBPower : pokemonAPower;

    return {
      winner: winnerPower.attacker,
      loser: loserPower.attacker,
      winnerScore: winnerPower.finalPower,
      loserScore: loserPower.finalPower,
      battleLog: this.createBattleLog(pokemonAPower, pokemonBPower, winnerPower, didPokemonAWin)
    };
  }

  teamBattle(teamA: BattlePokemon[], teamB: BattlePokemon[]): TeamBattleResult {
    if (teamA.length === 0 || teamB.length === 0) {
      throw new Error('Both teams must include at least one Pokemon');
    }

    const remainingTeamA = [...teamA];
    const remainingTeamB = [...teamB];
    const rounds: TeamBattleRound[] = [];
    const battleLog: string[] = [];

    while (remainingTeamA.length > 0 && remainingTeamB.length > 0) {
      const roundNumber = rounds.length + 1;
      const pokemonA = remainingTeamA[0];
      const pokemonB = remainingTeamB[0];
      const battleResult = this.battle(pokemonA, pokemonB);
      const didTeamAWin = battleResult.winner.id === pokemonA.id;
      const winnerTeam: BattleTeam = didTeamAWin ? 'A' : 'B';
      const loserTeam: BattleTeam = didTeamAWin ? 'B' : 'A';

      if (didTeamAWin) {
        remainingTeamB.shift();
      } else {
        remainingTeamA.shift();
      }

      const roundLog = [
        `Round ${roundNumber}: Team A ${pokemonA.name} vs Team B ${pokemonB.name}.`,
        ...battleResult.battleLog,
        `Round ${roundNumber} winner: Team ${winnerTeam} ${battleResult.winner.name}.`
      ];

      rounds.push({
        round: roundNumber,
        pokemonA: this.toSummary(pokemonA),
        pokemonB: this.toSummary(pokemonB),
        winner: battleResult.winner,
        loser: battleResult.loser,
        winnerTeam,
        loserTeam,
        winnerScore: battleResult.winnerScore,
        loserScore: battleResult.loserScore,
        battleLog: roundLog
      });
      battleLog.push(...roundLog);
    }

    const winnerTeam: BattleTeam = remainingTeamA.length > 0 ? 'A' : 'B';
    const survivingPokemon = (winnerTeam === 'A' ? remainingTeamA : remainingTeamB).map((pokemon) =>
      this.toSummary(pokemon)
    );

    battleLog.push(`Team ${winnerTeam} wins with ${survivingPokemon.length} Pokemon remaining.`);

    return {
      winnerTeam,
      survivingPokemon,
      rounds,
      battleLog
    };
  }

  private createBattleLog(
    pokemonAPower: BattlePowerBreakdown,
    pokemonBPower: BattlePowerBreakdown,
    winnerPower: BattlePowerBreakdown,
    didPokemonAWin: boolean
  ): string[] {
    const tieBreakerNote =
      pokemonAPower.finalPower === pokemonBPower.finalPower && didPokemonAWin
        ? ' Tie resolved in favor of the first Pokemon.'
        : '';

    return [
      this.describePowerBreakdown(pokemonAPower),
      this.describePowerBreakdown(pokemonBPower),
      `Winner: ${winnerPower.attacker.name} wins with ${winnerPower.finalPower} power.${tieBreakerNote}`
    ];
  }

  private describePowerBreakdown(power: BattlePowerBreakdown): string {
    const typeAdvantageText =
      power.typeAdvantage.matchedTypes.length > 0
        ? `type advantage ${power.typeAdvantage.total} from ${power.typeAdvantage.matchedTypes.join(', ')}`
        : `type advantage ${power.typeAdvantage.total}`;

    return `${power.attacker.name}: base score ${power.baseScore.total}, multiplier bonus ${power.multiplierBonus.total}, evolution bonus ${power.evolutionBonus.total}, ${typeAdvantageText}, final score ${power.finalPower}.`;
  }

  private toSummary(pokemon: BattlePokemon): BattlePokemonSummary {
    return {
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.type
    };
  }
}

export const battleEngineService = new BattleEngineService();
