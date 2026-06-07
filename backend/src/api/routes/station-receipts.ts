import { FastifyInstance } from 'fastify';
import { StationReceiptService } from '../../services/station-receipt.service.js';
import { createStationReceiptSchema } from '../../schemas/index.js';

const stationReceiptService = new StationReceiptService();

export async function stationReceiptsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request) => {
    const { limit = 50, offset = 0, status, meal_order_id } = request.query as { 
      limit?: number; 
      offset?: number; 
      status?: string;
      meal_order_id?: string;
    };
    
    if (meal_order_id) {
      return stationReceiptService.getByMealOrderId(parseInt(meal_order_id, 10));
    }
    
    if (status) {
      return stationReceiptService.getByStatus(status);
    }
    
    return stationReceiptService.getAll(limit, offset);
  });

  fastify.get('/count', async () => {
    const total = await stationReceiptService.count();
    const byStatus = await stationReceiptService.countByStatus();
    return { total, by_status: byStatus };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const receipt = await stationReceiptService.getById(parseInt(id, 10));
    
    if (!receipt) {
      reply.code(404);
      return { error: 'Station receipt not found' };
    }
    
    return receipt;
  });

  fastify.post('/', async (request, reply) => {
    try {
      const body = createStationReceiptSchema.parse(request.body);
      const receipt = await stationReceiptService.create(body);
      reply.code(201);
      return receipt;
    } catch (error) {
      reply.code(400);
      return { error: (error as Error).message };
    }
  });

  fastify.post('/:id/close', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { conclusion: string; handler: string };
    
    const receipt = await stationReceiptService.close(parseInt(id, 10), body.conclusion, body.handler);
    
    if (!receipt) {
      reply.code(404);
      return { error: 'Station receipt not found' };
    }
    
    return receipt;
  });
}
