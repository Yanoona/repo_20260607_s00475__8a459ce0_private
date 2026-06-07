import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MealOrderRepository } from '../src/repositories/meal-order.repository.js';
import { pool } from '../src/db/index.js';

const mealOrderRepo = new MealOrderRepository();

describe('MealOrderRepository', () => {
  beforeAll(async () => {
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('findAll', () => {
    it('should return array of meal orders', async () => {
      const orders = await mealOrderRepo.findAll(10, 0);
      expect(Array.isArray(orders)).toBe(true);
    });
  });

  describe('findById', () => {
    it('should return null for non-existent id', async () => {
      const order = await mealOrderRepo.findById(999999);
      expect(order).toBeNull();
    });
  });

  describe('count', () => {
    it('should return a number', async () => {
      const count = await mealOrderRepo.count();
      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  describe('countByStatus', () => {
    it('should return array of status counts', async () => {
      const counts = await mealOrderRepo.countByStatus();
      expect(Array.isArray(counts)).toBe(true);
    });
  });
});
