import { query, queryOne } from '../db/index.js';
import { OperationLog } from '../models/index.js';

export class OperationLogRepository {
  async create(data: {
    entity_type: string;
    entity_id: number;
    action: string;
    old_value?: string;
    new_value?: string;
    operator?: string;
  }): Promise<OperationLog> {
    const result = await queryOne<OperationLog>(
      `INSERT INTO operation_logs (entity_type, entity_id, action, old_value, new_value, operator)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [data.entity_type, data.entity_id, data.action, data.old_value || null, 
       data.new_value || null, data.operator || null]
    );
    return result!;
  }

  async findByEntity(entityType: string, entityId: number): Promise<OperationLog[]> {
    return query<OperationLog>(
      'SELECT * FROM operation_logs WHERE entity_type = $1 AND entity_id = $2 ORDER BY created_at DESC',
      [entityType, entityId]
    );
  }

  async findByEntityType(entityType: string, limit = 50): Promise<OperationLog[]> {
    return query<OperationLog>(
      'SELECT * FROM operation_logs WHERE entity_type = $1 ORDER BY created_at DESC LIMIT $2',
      [entityType, limit]
    );
  }

  async getRecent(limit = 100): Promise<OperationLog[]> {
    return query<OperationLog>(
      'SELECT * FROM operation_logs ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
  }
}
