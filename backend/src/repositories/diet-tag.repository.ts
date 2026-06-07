import { query, queryOne } from '../db/index.js';
import { DietTag } from '../models/index.js';

export class DietTagRepository {
  async findAll(limit = 50, offset = 0): Promise<DietTag[]> {
    return query<DietTag>(
      'SELECT * FROM diet_tags ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
  }

  async findById(id: number): Promise<DietTag | null> {
    return queryOne<DietTag>('SELECT * FROM diet_tags WHERE id = $1', [id]);
  }

  async findByTagNo(tagNo: string): Promise<DietTag | null> {
    return queryOne<DietTag>('SELECT * FROM diet_tags WHERE tag_no = $1', [tagNo]);
  }

  async findByCategory(category: string): Promise<DietTag[]> {
    return query<DietTag>('SELECT * FROM diet_tags WHERE category = $1 ORDER BY severity_level DESC', [category]);
  }

  async create(data: {
    tag_no: string;
    name: string;
    description?: string;
    responsible_person?: string;
    category?: string;
    severity_level?: number;
    status?: string;
  }): Promise<DietTag> {
    const result = await queryOne<DietTag>(
      `INSERT INTO diet_tags (tag_no, name, description, responsible_person, category, severity_level, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [data.tag_no, data.name, data.description || null, data.responsible_person || null, 
       data.category || null, data.severity_level || 1, data.status || 'active']
    );
    return result!;
  }

  async update(id: number, data: Partial<DietTag>): Promise<DietTag | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    if (data.responsible_person !== undefined) {
      fields.push(`responsible_person = $${paramIndex++}`);
      values.push(data.responsible_person);
    }
    if (data.category !== undefined) {
      fields.push(`category = $${paramIndex++}`);
      values.push(data.category);
    }
    if (data.severity_level !== undefined) {
      fields.push(`severity_level = $${paramIndex++}`);
      values.push(data.severity_level);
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

    return queryOne<DietTag>(
      `UPDATE diet_tags SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  }

  async count(): Promise<number> {
    const result = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM diet_tags');
    return parseInt(result?.count || '0', 10);
  }

  async countByCategory(): Promise<{ category: string; count: string }[]> {
    return query<{ category: string; count: string }>(
      'SELECT category, COUNT(*) as count FROM diet_tags GROUP BY category'
    );
  }
}
