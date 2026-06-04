import request from 'supertest';

import { createApp } from '../src/app';
import { battleService } from '../src/services/battleService';
import { NotFoundError } from '../src/utils/appError';

describe('POST /battle', () => {
  const app = createApp();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the team battle result', async () => {
    jest.spyOn(battleService, 'createBattle').mockResolvedValue({
      winnerTeam: 'A',
      rounds: [],
      battleLog: ['Round 1: Team A Pikachu vs Team B Charmander.', 'Team A wins.']
    });

    const response = await request(app)
      .post('/battle')
      .send({
        teamA: ['Pikachu', 'Bulbasaur'],
        teamB: ['Charmander', 'Squirtle']
      })
      .expect(200);

    expect(response.body).toEqual({
      winnerTeam: 'A',
      rounds: [],
      battleLog: ['Round 1: Team A Pikachu vs Team B Charmander.', 'Team A wins.']
    });
    expect(battleService.createBattle).toHaveBeenCalledWith({
      teamA: ['Pikachu', 'Bulbasaur'],
      teamB: ['Charmander', 'Squirtle']
    });
  });

  it('returns 400 with consistent validation errors for invalid team input', async () => {
    const createBattleSpy = jest.spyOn(battleService, 'createBattle');

    const response = await request(app)
      .post('/battle')
      .send({
        teamA: [],
        teamB: ['Charmander']
      })
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      message: 'Validation failed',
      details: [
        {
          path: 'teamA',
          message: 'teamA must include at least 1 Pokemon'
        }
      ]
    });
    expect(createBattleSpy).not.toHaveBeenCalled();
  });

  it('returns 400 when a team has more than six Pokemon', async () => {
    const createBattleSpy = jest.spyOn(battleService, 'createBattle');

    const response = await request(app)
      .post('/battle')
      .send({
        teamA: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
        teamB: ['Charmander']
      })
      .expect(400);

    expect(response.body).toEqual({
      success: false,
      message: 'Validation failed',
      details: [
        {
          path: 'teamA',
          message: 'teamA must include no more than 6 Pokemon'
        }
      ]
    });
    expect(createBattleSpy).not.toHaveBeenCalled();
  });

  it('returns 404 when a Pokemon does not exist', async () => {
    jest
      .spyOn(battleService, 'createBattle')
      .mockRejectedValue(new NotFoundError('Pokemon not found: Missingno'));

    const response = await request(app)
      .post('/battle')
      .send({
        teamA: ['Missingno'],
        teamB: ['Charmander']
      })
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      message: 'Pokemon not found: Missingno',
      details: null
    });
  });
});
