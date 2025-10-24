import 'dotenv/config';
import Fastify from 'fastify';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import fastifySensible from '@fastify/sensible';
import fastifyCors from '@fastify/cors';
import addFormats from 'ajv-formats';

import prismaPlugin from './plugins/prisma';
import healthRoute from './routes/health';
import tasksRoutes from './routes/tasks'

const server = Fastify({
  logger: true,
  ajv: {
    customOptions: {
      coerceTypes: true,
      allErrors: true,
      removeAdditional: 'failing'
    },
    plugins: [addFormats]
  }
}).withTypeProvider<TypeBoxTypeProvider>();

await server.register(fastifySensible);
await server.register(fastifyCors, { origin: true });
await server.register(prismaPlugin);

await server.register(healthRoute);
await server.register(tasksRoutes, { prefix: '/tasks' });

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

try {
  await server.listen({ port, host });
  server.log.info(`Server listening on http://${host}:${port}`);
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
