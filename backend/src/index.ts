import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { mealOrdersRoutes } from './api/routes/meal-orders.js';
import { dietTagsRoutes } from './api/routes/diet-tags.js';
import { mealRoutesRoutes } from './api/routes/meal-routes.js';
import { stationReceiptsRoutes } from './api/routes/station-receipts.js';
import { substituteMealsRoutes } from './api/routes/substitute-meals.js';
import { kitchenBatchsRoutes } from './api/routes/kitchen-batchs.js';
import { exceptionFeedbacksRoutes } from './api/routes/exception-feedbacks.js';
import { ruleConfigsRoutes } from './api/routes/rule-configs.js';
import { statisticsRoutes } from './api/routes/statistics.js';
import { calculateRoutes } from './api/routes/calculate.js';
import { batchRoutes } from './api/routes/batch.js';

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: true
});

await fastify.register(mealOrdersRoutes, { prefix: '/api/meal-orders' });
await fastify.register(dietTagsRoutes, { prefix: '/api/diet-tags' });
await fastify.register(mealRoutesRoutes, { prefix: '/api/meal-routes' });
await fastify.register(stationReceiptsRoutes, { prefix: '/api/station-receipts' });
await fastify.register(substituteMealsRoutes, { prefix: '/api/substitute-meals' });
await fastify.register(kitchenBatchsRoutes, { prefix: '/api/kitchen-batchs' });
await fastify.register(exceptionFeedbacksRoutes, { prefix: '/api/exception-feedbacks' });
await fastify.register(ruleConfigsRoutes, { prefix: '/api/rule-configs' });
await fastify.register(statisticsRoutes, { prefix: '/api/statistics' });
await fastify.register(calculateRoutes, { prefix: '/api/calculate' });
await fastify.register(batchRoutes, { prefix: '/api/batch' });

fastify.get('/api/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Server listening on http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
