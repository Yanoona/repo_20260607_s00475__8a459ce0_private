import { FastifyInstance } from 'fastify';
import { DietTagService } from '../../services/diet-tag.service.js';
import { createDietTagSchema } from '../../schemas/index.js';

const dietTagService = new DietTagService();

export async function dietTagsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, category } = request.query as { limit?: number; offset?: number; category?: string };
    
    if (category) {
      return dietTagService.getByCategory(category);
    }
    
    return dietTagService.getAll(limit, offset);
  });

  fastify.get('/count', async () => {
    const total = await dietTagService.count();
    const byCategory = await dietTagService.countByCategory();
    return { total, by_category: byCategory };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const tag = await dietTagService.getById(parseInt(id, 10));
    
    if (!tag) {
      reply.code(404);
      return { error: 'Diet tag not found' };
    }
    
    return tag;
  });

  fastify.post('/', async (request, reply) => {
    const body = createDietTagSchema.parse(request.body);
    const tag = await dietTagService.create(body);
    reply.code(201);
    return tag;
  });

  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    const tag = await dietTagService.update(parseInt(id, 10), body);
    
    if (!tag) {
      reply.code(404);
      return { error: 'Diet tag not found' };
    }
    
    return tag;
  });
}
