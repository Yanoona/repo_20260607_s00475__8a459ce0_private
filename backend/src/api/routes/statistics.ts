import { FastifyInstance } from 'fastify';
import { StatisticsService } from '../../services/statistics.service.js';

const statisticsService = new StatisticsService();

export async function statisticsRoutes(fastify: FastifyInstance) {
  fastify.get('/overview', async () => {
    return statisticsService.getOverview();
  });

  fastify.get('/diet-hit-rate', async () => {
    return statisticsService.getDietHitRate();
  });

  fastify.get('/exceptions', async () => {
    return statisticsService.getExceptions();
  });
}
