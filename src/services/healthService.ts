import type { HealthStatus } from '../types/health';

export const healthService = {
  getStatus(): HealthStatus {
    return {
      status: 'ok'
    };
  }
};
