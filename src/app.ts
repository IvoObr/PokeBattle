import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import routes from './routes';
import { config } from './utils/config';

export const createApp = (): express.Application => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

  app.use(routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
