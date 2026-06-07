import { FastifyInstance } from 'fastify';
import { SubstituteMealService } from '../../services/substitute-meal.service.js';
import { createSubstituteMealSchema } from '../../schemas/index.js';

const substituteMealService = new SubstituteMealService();

export async function substituteMealsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, status, meal_order_id } = request.query as { 
      limit?: number; 
      offset?: number; 
      status?: string;
      meal_order_id?: string;
    };
    
    if (meal_order_id) {
      return substituteMealService.getByMealOrderId(parseInt(meal_order_id, 10));
    }
    
    if (status) {
      return substituteMealService.getByStatus(status);
    }
    
    return substituteMealService.getAll(limit, offset);
  });

  fastify.get('/count', async () => {
    return { total: await substituteMealService.count() };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const meal = await substituteMealService.getById(parseInt(id, 10));
    
    if (!meal) {
      reply.code(404);
      return { error: 'Substitute meal not found' };
    }
    
    return meal;
  });

  fastify.post('/', async (request, reply) => {
    const body = createSubstituteMealSchema.parse(request.body);
    const meal = await substituteMealService.create(body);
    reply.code(201);
    return meal;
  });
}
