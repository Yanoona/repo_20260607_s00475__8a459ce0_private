import { describe, it, expect, vi } from 'vitest';
import { mealOrdersApi, calculateApi } from '../src/services/api';
import type { MealOrder, PriorityResult } from '../src/types/index';

describe('API Service', () => {
  describe('mealOrdersApi', () => {
    it('should have getAll method', () => {
      expect(typeof mealOrdersApi.getAll).toBe('function');
    });

    it('should have getById method', () => {
      expect(typeof mealOrdersApi.getById).toBe('function');
    });

    it('should have create method', () => {
      expect(typeof mealOrdersApi.create).toBe('function');
    });

    it('should have update method', () => {
      expect(typeof mealOrdersApi.update).toBe('function');
    });

    it('should have transition method', () => {
      expect(typeof mealOrdersApi.transition).toBe('function');
    });

    it('should have getCount method', () => {
      expect(typeof mealOrdersApi.getCount).toBe('function');
    });
  });

  describe('calculateApi', () => {
    it('should have calculatePriority method', () => {
      expect(typeof calculateApi.calculatePriority).toBe('function');
    });

    it('should have validateDietTag method', () => {
      expect(typeof calculateApi.validateDietTag).toBe('function');
    });

    it('should have validateEvidence method', () => {
      expect(typeof calculateApi.validateEvidence).toBe('function');
    });
  });
});

describe('Types', () => {
  it('should have correct MealOrderStatus values', async () => {
    const { MealOrderStatus } = await import('../src/types/index');
    expect(MealOrderStatus.PENDING).toBe('pending');
    expect(MealOrderStatus.CHECKING).toBe('checking');
    expect(MealOrderStatus.ROUTING).toBe('routing');
    expect(MealOrderStatus.DELIVERING).toBe('delivering');
    expect(MealOrderStatus.RECEIVED).toBe('received');
    expect(MealOrderStatus.EXCEPTION).toBe('exception');
    expect(MealOrderStatus.ARCHIVED).toBe('archived');
  });

  it('should have correct RiskLevel values', async () => {
    const { RiskLevel } = await import('../src/types/index');
    expect(RiskLevel.LOW).toBe('low');
    expect(RiskLevel.MEDIUM).toBe('medium');
    expect(RiskLevel.HIGH).toBe('high');
    expect(RiskLevel.CRITICAL).toBe('critical');
  });

  it('should have statusLabels mapping', async () => {
    const { statusLabels } = await import('../src/types/index');
    expect(statusLabels['pending']).toBe('待核对');
    expect(statusLabels['checking']).toBe('核对中');
    expect(statusLabels['exception']).toBe('异常');
  });
});
