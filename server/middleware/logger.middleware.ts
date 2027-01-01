import morgan from 'morgan';
import type { StreamEntry } from 'winston';
import { logger } from '../utils/logger.js';

// ─── Morgan HTTP Logger ───────────────────────────────────────────────────────
// Pipes HTTP request logs through Winston at the 'http' level.

const stream: StreamEntry = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

export const httpLogger = morgan('short', { stream });
