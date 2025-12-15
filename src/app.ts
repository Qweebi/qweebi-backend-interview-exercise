import Fastify from 'fastify';
import { tasksRoutes } from './routes/tasks.js';

export function buildApp() {
  const app = Fastify({
    logger: true,
  });

  // Register routes
  app.register(tasksRoutes, { prefix: '/tasks' });

  // Health check endpoint
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Global error handler
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    // Send appropriate error response
    reply.status(error.statusCode || 500).send({
      error: error.name,
      message: error.message,
    });
  });

  return app;
}
