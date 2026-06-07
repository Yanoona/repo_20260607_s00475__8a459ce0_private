import { query, queryOne } from '../db/index.js';
import { MealRoute, RouteSnapshot } from '../models/index.js';

export class MealRouteRepository {
  async findAll(limit = 50, offset = 0): Promise<MealRoute[]> {
    return query<MealRoute>(
      'SELECT * FROM meal_routes ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
  }

  async findById(id: number): Promise<MealRoute | null> {
    return queryOne<MealRoute>('SELECT * FROM meal_routes WHERE id = $1', [id]);
  }

  async findByRouteNo(routeNo: string): Promise<MealRoute | null> {
    return queryOne<MealRoute>('SELECT * FROM meal_routes WHERE route_no = $1', [routeNo]);
  }

  async findByStatus(status: string): Promise<MealRoute[]> {
    return query<MealRoute>('SELECT * FROM meal_routes WHERE status = $1 ORDER BY created_at DESC', [status]);
  }

  async create(data: {
    route_no: string;
    version?: number;
    source?: string;
    deadline?: Date;
    confirmer?: string;
    risk_level?: string;
    stations?: string[];
    status?: string;
  }): Promise<MealRoute> {
    const result = await queryOne<MealRoute>(
      `INSERT INTO meal_routes (route_no, version, source, deadline, confirmer, risk_level, stations, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [data.route_no, data.version || 1, data.source || null, data.deadline || null,
       data.confirmer || null, data.risk_level || 'low', data.stations || [], data.status || 'draft']
    );
    return result!;
  }

  async update(id: number, data: Partial<MealRoute>): Promise<MealRoute | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.source !== undefined) {
      fields.push(`source = $${paramIndex++}`);
      values.push(data.source);
    }
    if (data.deadline !== undefined) {
      fields.push(`deadline = $${paramIndex++}`);
      values.push(data.deadline);
    }
    if (data.confirmer !== undefined) {
      fields.push(`confirmer = $${paramIndex++}`);
      values.push(data.confirmer);
    }
    if (data.risk_level !== undefined) {
      fields.push(`risk_level = $${paramIndex++}`);
      values.push(data.risk_level);
    }
    if (data.stations !== undefined) {
      fields.push(`stations = $${paramIndex++}`);
      values.push(data.stations);
    }
    if (data.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(data.status);
    }
    if (data.version !== undefined) {
      fields.push(`version = $${paramIndex++}`);
      values.push(data.version);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<MealRoute>(
      `UPDATE meal_routes SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  }

  async createSnapshot(routeId: number, version: number, snapshotData: string, operator?: string): Promise<RouteSnapshot> {
    const result = await queryOne<RouteSnapshot>(
      `INSERT INTO route_snapshots (route_id, version, snapshot_data, operator)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [routeId, version, snapshotData, operator || null]
    );
    return result!;
  }

  async getSnapshots(routeId: number): Promise<RouteSnapshot[]> {
    return query<RouteSnapshot>(
      'SELECT * FROM route_snapshots WHERE route_id = $1 ORDER BY version DESC',
      [routeId]
    );
  }

  async count(): Promise<number> {
    const result = await queryOne<{ count: string }>('SELECT COUNT(*) as count FROM meal_routes');
    return parseInt(result?.count || '0', 10);
  }

  async countByRiskLevel(): Promise<{ risk_level: string; count: string }[]> {
    return query<{ risk_level: string; count: string }>(
      'SELECT risk_level, COUNT(*) as count FROM meal_routes GROUP BY risk_level'
    );
  }
}
