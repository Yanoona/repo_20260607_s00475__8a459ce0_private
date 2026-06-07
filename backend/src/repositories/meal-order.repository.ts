import { query, queryOne } from '../db/index.js';
import { MealOrder, DietTag } from '../models/index.js';

export class MealOrderRepository {
  async findAll(limit = 50, offset = 0): Promise<MealOrder[]> {
    return query<MealOrder>(
      'SELECT * FROM meal_orders ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
  }

  async findById(id: number): Promise<MealOrder | null> {
    return queryOne<MealOrder>('SELECT * FROM meal_orders WHERE id = $1', [id]);
  }

  async findByOrderNo(orderNo: string): Promise<MealOrder | null> {
    return queryOne<MealOrder>('SELECT * FROM meal_orders WHERE order_no = $1', [orderNo]);
  }

  async findByStatus(status: string): Promise<MealOrder[]> {
    return query<MealOrder>('SELECT * FROM meal_orders WHERE status = $1 ORDER BY created_at DESC', [status]);
  }

  async create(data: {
    order_no: string;
    name: string;
    responsible_person?: string;
    station?: string;
    meal_type?: string;
    status?: string;
  }): Promise<MealOrder> {
    const result = await queryOne<MealOrder>(
      `INSERT INTO meal_orders (order_no, name, responsible_person, station, meal_type, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [data.order_no, data.name, data.responsible_person || null, data.station || null, data.meal_type || null, data.status || 'pending']
    );
    return result!;
  }

  async update(id: number, data: Partial<MealOrder>): Promise<MealOrder | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.responsible_person !== undefined) {
      fields.push(`responsible_person = $${paramIndex++}`);
      values.push(data.responsible_person);
    }
    if (data.station !== undefined) {
      fields.push(`station = $${paramIndex++}`);
      values.push(data.station);
    }
    if (data.meal_type !== undefined) {
      fields.push(`meal_type = $${paramIndex++}`);
      values.push(data.meal_type);
    }
    if (data.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }
    if (data.priority_score !== undefined) {
      fields.push(`priority_score = $${paramIndex++}`);
      values.push(data.priority_score);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<MealOrder>(
      `UPDATE meal_orders SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  }

  async updatePriorityScore(id: number, score: number): Promise<void> {
    await query('UPDATE meal_orders SET priority_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [score, id]);
  }

  async count(): Promise<number> {
    const result = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM meal_orders');
    return parseInt(result?.count || '0', 10);
  }

  async countByStatus(): Promise<{ status: string; count: string }[]> {
    return query<{ status: string; count: string }>(
      'SELECT status, COUNT(*) as count FROM meal_orders GROUP BY status'
    );
  }

  async getDietTags(mealOrderId: number): Promise<DietTag[]> {
    return query<DietTag>(
      `SELECT dt.* FROM diet_tags dt
       JOIN meal_order_diet_tags modt ON dt.id = modt.diet_tag_id
       WHERE modt.meal_order_id = $1`,
      [mealOrderId]
    );
  }

  async addDietTag(mealOrderId: number, dietTagId: number): Promise<void> {
    await query(
      'INSERT INTO meal_order_diet_tags (meal_order_id, diet_tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [mealOrderId, dietTagId]
    );
  }

  async removeDietTag(mealOrderId: number, dietTagId: number): Promise<void> {
    await query(
      'DELETE FROM meal_order_diet_tags WHERE meal_order_id = $1 AND diet_tag_id = $2',
      [mealOrderId, dietTagId]
    );
  }

  async clearDietTags(mealOrderId: number): Promise<void> {
    await query('DELETE FROM meal_order_diet_tags WHERE meal_order_id = $1', [mealOrderId]);
  }

  async hasDietTags(mealOrderId: number): Promise<boolean> {
    const result = await queryOne<{ count: string }>(
      'SELECT COUNT(*) as count FROM meal_order_diet_tags WHERE meal_order_id = $1',
      [mealOrderId]
    );
    return parseInt(result?.count || '0', 10) > 0;
  }
}
