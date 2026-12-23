import * as http from 'http';
import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { koaMiddleware } from '@as-integrations/koa';
import cors from '@koa/cors';
import Koa from 'koa';
import koaBody from 'koa-bodyparser';
import KoaRouter from '@koa/router';

import loggerCreator, { flushLoggers } from './logger';
import { ServerConfiguration } from './config';
import { typeDefs, resolvers } from './graphql';

const logger = loggerCreator(__filename);

const app = new Koa();
const router = new KoaRouter();
const httpServer = http.createServer(app.callback());

(async () => {
  const server = new ApolloServer({
    resolvers,
    typeDefs,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  });

  await server.start();

  router.all('/graphql', koaMiddleware(server));

  app
    .use(cors({
      origin: '*',
      allowMethods: ['GET', 'POST'],
    }))
    .use(koaBody({
      enableTypes: ['json'],
      jsonLimit: '2048',
    }))
    .use(router.routes())
    .use(router.allowedMethods());

  const port = ServerConfiguration.getPort();
  httpServer.listen(
    port,
    () => logger.info(`Server up!!! ${port}`),
  );

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down`);
    await server.stop();
    await new Promise<void>((resolve) => {
      httpServer.close(() => resolve());
    });
    await flushLoggers();
    process.exit(0);
  };

  process.once('SIGINT', () => { shutdown('SIGINT'); });
  process.once('SIGTERM', () => { shutdown('SIGTERM'); });
  process.once('uncaughtException', async (err) => {
    logger.error('Uncaught exception', { message: err.message, stack: err.stack });
    await flushLoggers();
    process.exit(1);
  });
})();
