import { query, queryOne } from '../db/index.js';
import { SubstituteMeal } from '../models/index.js';

export class SubstituteMealRepository {
  async findAll(limit = 50, offset = 0): Promise<SubstituteMeal[]> {
    return query<SubstituteMeal>(
      'SELECT * FROM substitute_meals ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
  }

  async findById(id: number): Promise<SubstituteMeal | null> {
    return queryOne<SubstituteMeal>('SELECT * FROM substitute_meals WHERE id = $1', [id]);
  }

  async findByMealOrderId(mealOrderId: number): Promise<SubstituteMeal[]> {
    return query<SubstituteMeal>(
      'SELECT * FROM substitute_meals WHERE meal_order_id = $1 ORDER BY created_at DESC',
      [mealOrderId]
    );
  }

  async findByStatus(status: string): Promise<SubstituteMeal[]> {
    return query<SubstituteMeal>(
      'SELECT * FROM substitute_meals WHERE status = $1 ORDER BY created_at DESC',
      [status]
    );
  }

  async create(data: {
    substitute_no: string;
    meal_order_id?: number;
    original_meal?: string;
    substitute_meal?: string;
    input_params?: string;
    output_result?: string;
    hit_rules?: string;
    exception_tags?: string[];
    calculated_at?: Date;
    status?: string;
  }): Promise<SubstituteMeal> {
    const result = await queryOne<SubstituteMeal>(
      `INSERT INTO substitute_meals (substitute_no, meal_order_id, original_meal, substitute_meal, input_params, output_result, hit_rules, exception_tags, calculated_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [data.substitute_no, data.meal_order_id || null, data.original_meal || null,
       data.substitute_meal || null, data.input_params || null, data.output_result || null,
       data.hit_rules || null, data.exception_tags || [], data.calculated_at || null, data.status || 'pending']
    );
    return result!;
  }

  async update(id: number, data: Partial<SubstituteMeal>): Promise<SubstituteMeal | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.original_meal !== undefined) {
      fields.push(`original_meal = $${paramIndex++}`);
      values.push(data.original_meal);
    }
    if (data.substitute_meal !== undefined) {
      fields.push(`substitute_meal = $${paramIndex++}`);
      values.push(data.substitute_meal);
    }
    if (data.input_params !== undefined) {
      fields.push(`input_params = $${paramIndex++}`);
      values.push(data.input_params);
    }
    if (data.output_result !== undefined) {
      fields.push(`output_result = $${paramIndex++}`);
      values.push(data.output_result);
    }
    if (data.hit_rules !== undefined) {
      fields.push(`hit_rules = $${paramIndex++}`);
      values.push(data.hit_rules);
    }
    if (data.exception_tags !== undefined) {
      fields.push(`exception_tags = $${paramIndex++}`);
      values.push(data.exception_tags);
    }
    if (data.calculated_at !== undefined) {
      fields.push(`calculated_at = $${paramIndex++}`);
      values.push(data.calculated_at);
    }
    if (data.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<SubstituteMeal>(
      `UPDATE substitute_meals SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  }

  async count(): Promise<number> {
    const result = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM substitute_meals');
    return parseInt(result?.count || '0', 10);
  }

  async countConsecutiveErrors(mealOrderId: number): Promise<number> {
    const result = await queryOne<{ count: string }>(
      `SELECT COUNT(*) as count FROM substitute_meals 
       WHERE meal_order_id = $1 AND '送错' = ANY(exception_tags) AND status = 'completed'`,
      [mealOrderId]
    );
    return parseInt(result?.count || '0', 10);
  }
}
