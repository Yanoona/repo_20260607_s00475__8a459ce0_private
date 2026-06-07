import { FastifyInstance } from 'fastify';
import { query } from '../../db/index.js';

export async function exceptionFeedbacksRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, status } = request.query as { limit?: number; offset?: number; status?: string };
    
    if (status) {
      return query('SELECT * FROM exception_feedbacks WHERE status = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3', [status, limit, offset]);
    }
    
    return query('SELECT * FROM exception_feedbacks ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]);
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('SELECT * FROM exception_feedbacks WHERE id = $1', [parseInt(id, 10)]);
    
    if (result.length === 0) {
      reply.code(404);
      return { error: 'Exception feedback not found' };
    }
    
    return result[0];
  });

  fastify.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const feedbackNo = `EF-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    
    const result = await query(
      `INSERT INTO exception_feedbacks (feedback_no, exception_type, description, input_params, output_result, hit_rules, exception_tags, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [feedbackNo, body.exception_type, body.description, body.input_params, body.output_result, body.hit_rules, body.exception_tags || [], body.status || 'open']
    );
    
    reply.code(201);
    return result[0];
  });

  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(body)) {
      if (['status', 'description', 'output_result', 'hit_rules', 'exception_tags'].includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      reply.code(400);
      return { error: 'No valid fields to update' };
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(parseInt(id, 10));

    const result = await query(
      `UPDATE exception_feedbacks SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    if (result.length === 0) {
      reply.code(404);
      return { error: 'Exception feedback not found' };
    }

    return result[0];
  });
}
