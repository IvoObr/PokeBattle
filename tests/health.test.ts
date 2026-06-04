import request from 'supertest';

import { createApp } from '../src/app';

describe('GET /health', () => {
  const app = createApp();

  it('returns an ok status', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toEqual({
      status: 'ok'
    });
  });

  it('returns centralized errors for unknown routes', async () => {
    const response = await request(app).get('/missing-route').expect(404);

    expect(response.body).toEqual({
      success: false,
      message: 'Route not found: GET /missing-route',
      details: null
    });
  });
});
