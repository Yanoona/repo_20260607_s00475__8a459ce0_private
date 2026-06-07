import { FastifyInstance } from 'fastify';
import { MealOrderService } from '../../services/meal-order.service.js';
import { createMealOrderSchema, updateMealOrderSchema, transitionMealOrderSchema } from '../../schemas/index.js';

const mealOrderService = new MealOrderService();

export async function mealOrdersRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request, reply) => {
    const { limit = 50, offset = 0, status } = request.query as { limit?: number; offset?: number; status?: string };
    
    if (status) {
      return mealOrderService.getByStatus(status);
    }
    
    return mealOrderService.getAll(limit, offset);
  });

  fastify.get('/count', async () => {
    const total = await mealOrderService.count();
    const byStatus = await mealOrderService.countByStatus();
    return { total, by_status: byStatus };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const order = await mealOrderService.getById(parseInt(id, 10));
    
    if (!order) {
      reply.code(404);
      return { error: 'Meal order not found' };
    }
    
    return order;
  });

  fastify.post('/', async (request, reply) => {
    const body = createMealOrderSchema.parse(request.body);
    const order = await mealOrderService.create(body);
    reply.code(201);
    return order;
  });

  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = updateMealOrderSchema.parse(request.body);
    const order = await mealOrderService.update(parseInt(id, 10), body);
    
    if (!order) {
      reply.code(404);
      return { error: 'Meal order not found' };
    }
    
    return order;
  });

  fastify.post('/:id/transition', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = transitionMealOrderSchema.parse(request.body);
    
    try {
      const order = await mealOrderService.transition(parseInt(id, 10), body);
      
      if (!order) {
        reply.code(404);
        return { error: 'Meal order not found' };
      }
      
      return order;
    } catch (error) {
      reply.code(400);
      return { error: (error as Error).message };
    }
  });
}
