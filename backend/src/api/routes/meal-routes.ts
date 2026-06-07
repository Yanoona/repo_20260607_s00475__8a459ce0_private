import { FastifyInstance } from 'fastify';
import { MealRouteService } from '../../services/meal-route.service.js';
import { createMealRouteSchema, confirmMealRouteSchema } from '../../schemas/index.js';

const mealRouteService = new MealRouteService();

export async function mealRoutesRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, status } = request.query as { limit?: number; offset?: number; status?: string };
    
    if (status) {
      return mealRouteService.getByStatus(status);
    }
    
    return mealRouteService.getAll(limit, offset);
  });

  fastify.get('/count', async () => {
    const total = await mealRouteService.count();
    const byRiskLevel = await mealRouteService.countByRiskLevel();
    return { total, by_risk_level: byRiskLevel };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const route = await mealRouteService.getById(parseInt(id, 10));
    
    if (!route) {
      reply.code(404);
      return { error: 'Meal route not found' };
    }
    
    return route;
  });

  fastify.get('/:id/snapshots', async (request, reply) => {
    const { id } = request.params as { id: string };
    const snapshots = await mealRouteService.getSnapshots(parseInt(id, 10));
    return snapshots;
  });

  fastify.post('/', async (request, reply) => {
    const body = createMealRouteSchema.parse(request.body);
    const route = await mealRouteService.create(body);
    reply.code(201);
    return route;
  });

  fastify.post('/:id/confirm', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = confirmMealRouteSchema.parse(request.body);
    
    const route = await mealRouteService.confirm(parseInt(id, 10), body);
    
    if (!route) {
      reply.code(404);
      return { error: 'Meal route not found' };
    }
    
    return route;
  });

  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    const operator = body.operator as string | undefined;
    
    const route = await mealRouteService.updateVersion(parseInt(id, 10), body, operator);
    
    if (!route) {
      reply.code(404);
      return { error: 'Meal route not found' };
    }
    
    return route;
  });
}
