import { FastifyInstance } from 'fastify';
import { CalculateService } from '../../services/calculate.service.js';
import { calculatePrioritySchema } from '../../schemas/index.js';

const calculateService = new CalculateService();

export async function calculateRoutes(fastify: FastifyInstance) {
  fastify.post('/priority', async (request) => {
    const body = calculatePrioritySchema.parse(request.body);
    return calculateService.calculatePriority(body);
  });

  fastify.post('/validate/diet-tag', async (request) => {
    const body = request.body as { has_diet_tags: boolean };
    return calculateService.validateDietTagAssociation(body.has_diet_tags);
  });

  fastify.post('/validate/evidence', async (request) => {
    const body = request.body as { trigger_reason: string; has_evidence: boolean };
    return calculateService.validateExceptionEvidence(body.trigger_reason, body.has_evidence);
  });
}
