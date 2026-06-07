import { FastifyInstance } from 'fastify';
import { query } from '../../db/index.js';
import { batchImportSchema } from '../../schemas/index.js';

export async function batchRoutes(fastify: FastifyInstance) {
  fastify.post('/import', async (request, reply) => {
    const body = batchImportSchema.parse(request.body);
    const results: { success: number; failed: number; errors: string[] } = {
      success: 0,
      failed: 0,
      errors: []
    };

    const client = await (await import('../../db/index.js')).pool.connect();
    
    try {
      await client.query('BEGIN');

      for (const item of body.data) {
        try {
          switch (body.entity_type) {
            case 'meal_orders': {
              const orderNo = `MO-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
              await client.query(
                `INSERT INTO meal_orders (order_no, name, responsible_person, station, meal_type, status)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [orderNo, item.name, item.responsible_person, item.station, item.meal_type, item.status || 'pending']
              );
              results.success++;
              break;
            }
            case 'diet_tags': {
              const tagNo = `DT-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
              await client.query(
                `INSERT INTO diet_tags (tag_no, name, description, category, severity_level, responsible_person, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [tagNo, item.name, item.description, item.category, item.severity_level || 1, item.responsible_person, item.status || 'active']
              );
              results.success++;
              break;
            }
            case 'meal_routes': {
              const routeNo = `MR-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
              await client.query(
                `INSERT INTO meal_routes (route_no, version, source, deadline, confirmer, risk_level, stations, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [routeNo, 1, item.source, item.deadline, item.confirmer, item.risk_level || 'low', item.stations || [], item.status || 'draft']
              );
              results.success++;
              break;
            }
            default:
              results.errors.push(`Unknown entity type: ${body.entity_type}`);
              results.failed++;
          }
        } catch (error) {
          results.errors.push(`Failed to import item: ${(error as Error).message}`);
          results.failed++;
        }
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      reply.code(500);
      return { error: 'Batch import failed', details: (error as Error).message };
    } finally {
      client.release();
    }

    return results;
  });

  fastify.get('/export/:entity_type', async (request, reply) => {
    const { entity_type } = request.params as { entity_type: string };
    
    let tableName: string;
    switch (entity_type) {
      case 'meal_orders':
        tableName = 'meal_orders';
        break;
      case 'diet_tags':
        tableName = 'diet_tags';
        break;
      case 'meal_routes':
        tableName = 'meal_routes';
        break;
      case 'station_receipts':
        tableName = 'station_receipts';
        break;
      case 'substitute_meals':
        tableName = 'substitute_meals';
        break;
      default:
        reply.code(400);
        return { error: 'Invalid entity type' };
    }

    const data = await query(`SELECT * FROM ${tableName} ORDER BY created_at DESC LIMIT 1000`);
    
    reply.header('Content-Type', 'application/json');
    reply.header('Content-Disposition', `attachment; filename="${entity_type}_export.json"`);
    
    return data;
  });
}
