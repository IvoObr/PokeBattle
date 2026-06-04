import dotenv from 'dotenv';

import type { AppConfig, NodeEnvironment } from '../types/environment';

dotenv.config();

const parsePort = (value: string | undefined): number => {
  const port = Number(value ?? 3000);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a positive integer');
  }

  return port;
};

const parseNodeEnv = (value: string | undefined): NodeEnvironment => {
  if (value === 'production' || value === 'test' || value === 'development') {
    return value;
  }

  return 'development';
};

export const config: AppConfig = {
  nodeEnv: parseNodeEnv(process.env.NODE_ENV),
  port: parsePort(process.env.PORT),
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/pokemon-battle-simulator'
};
