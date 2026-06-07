import { FastifyInstance } from 'fastify';
import { query } from '../../db/index.js';

export async function kitchenBatchsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0 } = request.query as { limit?: number; offset?: number };
    return query('SELECT * FROM kitchen_batchs ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]);
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('SELECT * FROM kitchen_batchs WHERE id = $1', [parseInt(id, 10)]);
    
    if (result.length === 0) {
      reply.code(404);
      return { error: 'Kitchen batch not found' };
    }
    
    return result[0];
  });

  fastify.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const batchNo = `KB-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    
    const result = await query(
      `INSERT INTO kitchen_batchs (batch_no, kitchen_name, meal_count, input_params, output_result, hit_rules, exception_tags, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [batchNo, body.kitchen_name, body.meal_count || 0, body.input_params, body.output_result, body.hit_rules, body.exception_tags || [], body.status || 'pending']
    );
    
    reply.code(201);
    return result[0];
  });
}
