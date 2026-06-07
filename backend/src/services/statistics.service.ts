import { query } from '../db/index.js';
import { MealOrderRepository } from '../repositories/meal-order.repository.js';
import { DietTagRepository } from '../repositories/diet-tag.repository.js';
import { MealRouteRepository } from '../repositories/meal-route.repository.js';
import { StationReceiptRepository } from '../repositories/station-receipt.repository.js';
import { SubstituteMealRepository } from '../repositories/substitute-meal.repository.js';

const mealOrderRepo = new MealOrderRepository();
const dietTagRepo = new DietTagRepository();
const mealRouteRepo = new MealRouteRepository();
const stationReceiptRepo = new StationReceiptRepository();
const substituteMealRepo = new SubstituteMealRepository();

export interface OverviewStatistics {
  total_orders: number;
  orders_by_status: { status: string; count: number }[];
  total_diet_tags: number;
  total_routes: number;
  routes_by_risk: { risk_level: string; count: number }[];
  total_receipts: number;
  total_substitutes: number;
  recent_exceptions: number;
}

export interface DietHitRateStatistics {
  overall_hit_rate: number;
  by_category: { category: string; hit_rate: number; total: number; hit: number }[];
  by_station: { station: string; hit_rate: number; total: number; hit: number }[];
  trend: { date: string; hit_rate: number }[];
}

export class StatisticsService {
  async getOverview(): Promise<OverviewStatistics> {
    const [
      totalOrders,
      ordersByStatus,
      totalDietTags,
      totalRoutes,
      routesByRisk,
      totalReceipts,
      totalSubstitutes
    ] = await Promise.all([
      mealOrderRepo.count(),
      mealOrderRepo.countByStatus(),
      dietTagRepo.count(),
      mealRouteRepo.count(),
      mealRouteRepo.countByRiskLevel(),
      stationReceiptRepo.count(),
      substituteMealRepo.count()
    ]);

    const exceptionResult = await query<{ count: string }>(
      "SELECT COUNT(*) as count FROM meal_orders WHERE status = 'exception'"
    );
    const recentExceptions = parseInt(exceptionResult[0]?.count || '0', 10);

    return {
      total_orders: totalOrders,
      orders_by_status: ordersByStatus.map(s => ({ status: s.status, count: parseInt(s.count, 10) })),
      total_diet_tags: totalDietTags,
      total_routes: totalRoutes,
      routes_by_risk: routesByRisk.map(r => ({ risk_level: r.risk_level, count: parseInt(r.count, 10) })),
      total_receipts: totalReceipts,
      total_substitutes: totalSubstitutes,
      recent_exceptions: recentExceptions
    };
  }

  async getDietHitRate(): Promise<DietHitRateStatistics> {
    const totalOrders = await mealOrderRepo.count();
    const ordersWithTags = await query<{ count: string }>(
      `SELECT COUNT(DISTINCT meal_order_id) as count FROM meal_order_diet_tags`
    );
    const ordersWithTagCount = parseInt(ordersWithTags[0]?.count || '0', 10);
    const overallHitRate = totalOrders > 0 ? (ordersWithTagCount / totalOrders) * 100 : 0;

    const byCategory = await query<{ category: string; total: string; hit: string }>(
      `SELECT 
        dt.category,
        COUNT(DISTINCT mo.id) as total,
        COUNT(DISTINCT modt.meal_order_id) as hit
       FROM diet_tags dt
       LEFT JOIN meal_order_diet_tags modt ON dt.id = modt.diet_tag_id
       CROSS JOIN meal_orders mo
       WHERE dt.category IS NOT NULL
       GROUP BY dt.category`
    );

    const byStation = await query<{ station: string; total: string; hit: string }>(
      `SELECT 
        mo.station,
        COUNT(mo.id) as total,
        COUNT(modt.meal_order_id) as hit
       FROM meal_orders mo
       LEFT JOIN meal_order_diet_tags modt ON mo.id = modt.meal_order_id
       WHERE mo.station IS NOT NULL
       GROUP BY mo.station`
    );

    const trend = await query<{ date: string; hit_rate: string }>(
      `SELECT 
        DATE(created_at) as date,
        (COUNT(CASE WHEN EXISTS (
          SELECT 1 FROM meal_order_diet_tags WHERE meal_order_id = meal_orders.id
        ) THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0)) as hit_rate
       FROM meal_orders
       WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY date DESC`
    );

    return {
      overall_hit_rate: Math.round(overallHitRate * 10) / 10,
      by_category: byCategory.map(c => ({
        category: c.category,
        hit_rate: Math.round((parseInt(c.hit, 10) / Math.max(parseInt(c.total, 10), 1)) * 1000) / 10,
        total: parseInt(c.total, 10),
        hit: parseInt(c.hit, 10)
      })),
      by_station: byStation.map(s => ({
        station: s.station,
        hit_rate: Math.round((parseInt(s.hit, 10) / Math.max(parseInt(s.total, 10), 1)) * 1000) / 10,
        total: parseInt(s.total, 10),
        hit: parseInt(s.hit, 10)
      })),
      trend: trend.map(t => ({
        date: t.date,
        hit_rate: Math.round(parseFloat(t.hit_rate) * 10) / 10
      }))
    };
  }

  async getExceptions(): Promise<{
    total: number;
    by_type: { type: string; count: number }[];
    recent: { id: number; description: string; status: string; created_at: Date }[];
  }> {
    const feedbacks = await query<{ id: number; description: string; status: string; created_at: Date }>(
      `SELECT id, description, status, created_at FROM exception_feedbacks ORDER BY created_at DESC LIMIT 20`
    );

    const byType = await query<{ type: string; count: string }>(
      `SELECT exception_type as type, COUNT(*) as count 
       FROM exception_feedbacks 
       WHERE exception_type IS NOT NULL
       GROUP BY exception_type`
    );

    return {
      total: feedbacks.length,
      by_type: byType.map(t => ({ type: t.type, count: parseInt(t.count, 10) })),
      recent: feedbacks.slice(0, 10)
    };
  }
}
