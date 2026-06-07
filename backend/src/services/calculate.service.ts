import { config } from '../config/index.js';
import { CalculatePriorityInput } from '../schemas/index.js';

export interface PriorityResult {
  score: number;
  level: string;
  hit_rules: string[];
  deductions: { reason: string; points: number }[];
  suggestions: string[];
}

export class CalculateService {
  calculatePriority(input: CalculatePriorityInput): PriorityResult {
    const { weights, thresholds } = config.priority;
    
    const deductions: { reason: string; points: number }[] = [];
    const hitRules: string[] = [];
    const suggestions: string[] = [];

    let score = 100;

    const dietHitDeduction = (100 - input.diet_hit_rate) * weights.dietHitRate;
    if (dietHitDeduction > 0) {
      deductions.push({
        reason: `忌口命中率 ${input.diet_hit_rate}% 低于标准`,
        points: Math.round(dietHitDeduction * 10) / 10
      });
      score -= dietHitDeduction;
      hitRules.push('忌口命中率扣分规则');
    }

    const deliveryDeduction = (100 - input.delivery_on_time_rate) * weights.deliveryOnTimeRate;
    if (deliveryDeduction > 0) {
      deductions.push({
        reason: `配送准点率 ${input.delivery_on_time_rate}% 低于标准`,
        points: Math.round(deliveryDeduction * 10) / 10
      });
      score -= deliveryDeduction;
      hitRules.push('配送准点率扣分规则');
    }

    const receiptDeduction = input.receipt_diff_rate * weights.receiptDiffRate;
    if (receiptDeduction > 0) {
      deductions.push({
        reason: `签收差异率 ${input.receipt_diff_rate}%`,
        points: Math.round(receiptDeduction * 10) / 10
      });
      score -= receiptDeduction;
      hitRules.push('签收差异率扣分规则');
    }

    if (input.status_duration_hours && input.status_duration_hours > 24) {
      const durationDeduction = Math.min(input.status_duration_hours - 24, 48) * 0.5 * weights.statusDuration;
      deductions.push({
        reason: `状态停留时长 ${input.status_duration_hours} 小时超过阈值`,
        points: Math.round(durationDeduction * 10) / 10
      });
      score -= durationDeduction;
      hitRules.push('状态停留时长扣分规则');
    }

    if (input.exception_count && input.exception_count > 0) {
      const exceptionDeduction = input.exception_count * 5 * weights.exceptionCount;
      deductions.push({
        reason: `异常次数 ${input.exception_count} 次`,
        points: Math.round(exceptionDeduction * 10) / 10
      });
      score -= exceptionDeduction;
      hitRules.push('异常次数扣分规则');
    }

    score = Math.max(0, Math.min(100, score));

    let level: string;
    if (score < thresholds.highRisk) {
      level = 'critical';
      suggestions.push('建议立即处理，优先级最高');
      suggestions.push('建议检查忌口标签是否完整');
    } else if (score < thresholds.mediumRisk) {
      level = 'high';
      suggestions.push('建议优先处理');
      suggestions.push('建议检查配送路线');
    } else if (score < thresholds.lowRisk) {
      level = 'medium';
      suggestions.push('建议尽快处理');
    } else {
      level = 'low';
      suggestions.push('可按正常流程处理');
    }

    if (input.diet_hit_rate < 80) {
      suggestions.push('建议核对忌口标签匹配情况');
    }
    if (input.delivery_on_time_rate < 90) {
      suggestions.push('建议优化配送路线');
    }
    if (input.receipt_diff_rate > 5) {
      suggestions.push('建议检查签收流程');
    }

    return {
      score: Math.round(score * 10) / 10,
      level,
      hit_rules: hitRules,
      deductions,
      suggestions
    };
  }

  validateDietTagAssociation(hasDietTags: boolean): { valid: boolean; message: string } {
    if (!hasDietTags) {
      return {
        valid: false,
        message: '餐食订单与忌口标签之间缺少关联，禁止进入最终归档状态'
      };
    }
    return { valid: true, message: '关联检查通过' };
  }

  validateExceptionEvidence(triggerReason: string, hasEvidence: boolean): { valid: boolean; message: string } {
    if (triggerReason.includes('忌口标签遗漏')) {
      if (!hasEvidence) {
        return {
          valid: false,
          message: '忌口标签遗漏时必须补充至少一个证据字段'
        };
      }
    }
    return { valid: true, message: '证据检查通过' };
  }
}
