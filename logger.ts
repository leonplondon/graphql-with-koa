import * as winston from 'winston';
import * as path from 'path';
import type { Writable } from 'stream';

const createdLoggers: winston.Logger[] = [];

const loggerCreator = (artifact: string) => {
  const logger = winston
    .createLogger({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.label({ label: path.basename(artifact) }),
      ),
      exitOnError: false,
      level: 'info',
      transports: [
        new winston.transports.Console({
          level: 'verbose',
          format: winston.format.combine(
            winston.format.json(),
          ),
        }),
        new winston.transports.File({
          level: 'info',
          filename: 'app.log',
          format: winston.format.combine(
            winston.format.logstash(),
          ),
        }),
      ],
    });

  createdLoggers.push(logger);
  return logger;
};

const finishTransport = (transport: winston.transport) => new Promise<void>((resolve) => {
  if ((transport as Writable).writableFinished) {
    resolve();
    return;
  }
  transport.once('finish', () => resolve());
  transport.once('error', () => resolve());
});

const endLogger = (logger: winston.Logger) => new Promise<void>((resolve) => {
  logger.once('finish', () => resolve());
  logger.end();
});

/**
 * Ends every logger created by loggerCreator and waits until all buffered
 * entries have been written by their transports. Call before process.exit().
 */
export const flushLoggers = async (): Promise<void> => {
  await Promise.all(createdLoggers.map(async (logger) => {
    await endLogger(logger);
    await Promise.all(logger.transports.map(finishTransport));
  }));
};

export default loggerCreator;
