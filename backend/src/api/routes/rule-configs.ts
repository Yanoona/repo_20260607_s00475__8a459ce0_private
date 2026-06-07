import { FastifyInstance } from 'fastify';
import { query } from '../../db/index.js';

export async function ruleConfigsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, is_active } = request.query as { limit?: number; offset?: number; is_active?: string };
    
    if (is_active !== undefined) {
      return query('SELECT * FROM rule_configs WHERE is_active = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3', [is_active === 'true', limit, offset]);
    }
    
    return query('SELECT * FROM rule_configs ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]);
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('SELECT * FROM rule_configs WHERE id = $1', [parseInt(id, 10)]);
    
    if (result.length === 0) {
      reply.code(404);
      return { error: 'Rule config not found' };
    }
    
    return result[0];
  });

  fastify.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const ruleNo = body.rule_no as string || `RC-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
    
    const result = await query(
      `INSERT INTO rule_configs (rule_no, name, description, input_params, output_result, hit_rules, exception_tags, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [ruleNo, body.name, body.description, body.input_params, body.output_result, body.hit_rules, body.exception_tags || [], body.is_active ?? true]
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
      if (['name', 'description', 'input_params', 'output_result', 'hit_rules', 'exception_tags', 'is_active'].includes(key)) {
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
      `UPDATE rule_configs SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );

    if (result.length === 0) {
      reply.code(404);
      return { error: 'Rule config not found' };
    }

    return result[0];
  });
}
