import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { CalculateService } from '../src/services/calculate.service.js';

const calculateService = new CalculateService();

describe('CalculateService', () => {
  describe('calculatePriority', () => {
    it('should return high score for good metrics', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 95,
        delivery_on_time_rate: 98,
        receipt_diff_rate: 1,
        status_duration_hours: 2,
        exception_count: 0
      });

      expect(result.score).toBeGreaterThan(90);
      expect(result.level).toBe('low');
      expect(result.hit_rules.length).toBe(0);
      expect(result.deductions.length).toBe(0);
    });

    it('should return low score for poor metrics', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 60,
        delivery_on_time_rate: 70,
        receipt_diff_rate: 15,
        status_duration_hours: 48,
        exception_count: 5
      });

      expect(result.score).toBeLessThan(60);
      expect(result.level).toBe('critical');
      expect(result.hit_rules.length).toBeGreaterThan(0);
      expect(result.deductions.length).toBeGreaterThan(0);
      expect(result.suggestions.length).toBeGreaterThan(0);
    });

    it('should apply diet hit rate deduction correctly', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 80,
        delivery_on_time_rate: 100,
        receipt_diff_rate: 0
      });

      expect(result.hit_rules).toContain('忌口命中率扣分规则');
    });

    it('should apply delivery on time rate deduction correctly', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 100,
        delivery_on_time_rate: 80,
        receipt_diff_rate: 0
      });

      expect(result.hit_rules).toContain('配送准点率扣分规则');
    });

    it('should apply receipt diff rate deduction correctly', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 100,
        delivery_on_time_rate: 100,
        receipt_diff_rate: 10
      });

      expect(result.hit_rules).toContain('签收差异率扣分规则');
    });

    it('should apply status duration deduction for long wait times', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 100,
        delivery_on_time_rate: 100,
        receipt_diff_rate: 0,
        status_duration_hours: 36
      });

      expect(result.hit_rules).toContain('状态停留时长扣分规则');
    });

    it('should apply exception count deduction', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 100,
        delivery_on_time_rate: 100,
        receipt_diff_rate: 0,
        exception_count: 3
      });

      expect(result.hit_rules).toContain('异常次数扣分规则');
    });

    it('should provide suggestions for low diet hit rate', () => {
      const result = calculateService.calculatePriority({
        diet_hit_rate: 70,
        delivery_on_time_rate: 100,
        receipt_diff_rate: 0
      });

      expect(result.suggestions.some(s => s.includes('忌口标签'))).toBe(true);
    });
  });

  describe('validateDietTagAssociation', () => {
    it('should return valid when diet tags exist', () => {
      const result = calculateService.validateDietTagAssociation(true);
      expect(result.valid).toBe(true);
    });

    it('should return invalid when no diet tags', () => {
      const result = calculateService.validateDietTagAssociation(false);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('缺少关联');
    });
  });

  describe('validateExceptionEvidence', () => {
    it('should require evidence for diet tag missing', () => {
      const result = calculateService.validateExceptionEvidence('忌口标签遗漏', false);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('证据');
    });

    it('should pass when evidence is provided', () => {
      const result = calculateService.validateExceptionEvidence('忌口标签遗漏', true);
      expect(result.valid).toBe(true);
    });

    it('should pass for other trigger reasons without evidence', () => {
      const result = calculateService.validateExceptionEvidence('配送延迟', false);
      expect(result.valid).toBe(true);
    });
  });
});
