import mongoose from 'mongoose';

import { config } from './config';
import { logger } from './logger';

export const connectDatabase = async (): Promise<typeof mongoose> => {
  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connected');
  });

  mongoose.connection.on('error', (error) => {
    logger.error('MongoDB connection error', error);
  });

  return mongoose.connect(config.mongodbUri);
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
};
