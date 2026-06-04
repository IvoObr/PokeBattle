import { createApp } from './app';
import { connectDatabase } from './utils/database';
import { logger } from './utils/logger';
import { config } from './utils/config';

const startServer = async (): Promise<void> => {
  await connectDatabase();

  const app = createApp();

  app.listen(config.port, () => {
    logger.info(`Pokemon Battle Simulator API listening on port ${config.port}`);
  });
};

startServer().catch((error: unknown) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
