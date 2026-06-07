import { query, queryOne } from '../db/index.js';
import { StationReceipt } from '../models/index.js';

export class StationReceiptRepository {
  async findAll(limit = 50, offset = 0): Promise<StationReceipt[]> {
    return query<StationReceipt>(
      'SELECT * FROM station_receipts ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
  }

  async findById(id: number): Promise<StationReceipt | null> {
    return queryOne<StationReceipt>('SELECT * FROM station_receipts WHERE id = $1', [id]);
  }

  async findByMealOrderId(mealOrderId: number): Promise<StationReceipt[]> {
    return query<StationReceipt>(
      'SELECT * FROM station_receipts WHERE meal_order_id = $1 ORDER BY created_at DESC',
      [mealOrderId]
    );
  }

  async findByStatus(status: string): Promise<StationReceipt[]> {
    return query<StationReceipt>(
      'SELECT * FROM station_receipts WHERE status = $1 ORDER BY created_at DESC',
      [status]
    );
  }

  async create(data: {
    receipt_no: string;
    meal_order_id?: number;
    trigger_reason?: string;
    handler?: string;
    conclusion?: string;
    evidence_snapshot?: string;
    status?: string;
  }): Promise<StationReceipt> {
    const result = await queryOne<StationReceipt>(
      `INSERT INTO station_receipts (receipt_no, meal_order_id, trigger_reason, handler, conclusion, evidence_snapshot, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [data.receipt_no, data.meal_order_id || null, data.trigger_reason || null,
       data.handler || null, data.conclusion || null, data.evidence_snapshot || null, data.status || 'pending']
    );
    return result!;
  }

  async update(id: number, data: Partial<StationReceipt>): Promise<StationReceipt | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.trigger_reason !== undefined) {
      fields.push(`trigger_reason = $${paramIndex++}`);
      values.push(data.trigger_reason);
    }
    if (data.handler !== undefined) {
      fields.push(`handler = $${paramIndex++}`);
      values.push(data.handler);
    }
    if (data.conclusion !== undefined) {
      fields.push(`conclusion = $${paramIndex++}`);
      values.push(data.conclusion);
    }
    if (data.evidence_snapshot !== undefined) {
      fields.push(`evidence_snapshot = $${paramIndex++}`);
      values.push(data.evidence_snapshot);
    }
    if (data.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }
    if (data.closed_at !== undefined) {
      fields.push(`closed_at = $${paramIndex++}`);
      values.push(data.closed_at);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<StationReceipt>(
      `UPDATE station_receipts SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  }

  async count(): Promise<number> {
    const result = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM station_receipts');
    return parseInt(result?.count || '0', 10);
  }

  async countByStatus(): Promise<{ status: string; count: string }[]> {
    return query<{ status: string; count: string }>(
      'SELECT status, COUNT(*) as count FROM station_receipts GROUP BY status'
    );
  }
}
