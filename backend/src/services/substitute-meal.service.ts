import { v4 as uuidv4 } from 'uuid';
import { SubstituteMealRepository } from '../repositories/substitute-meal.repository.js';
import { MealRouteRepository } from '../repositories/meal-route.repository.js';
import { SubstituteMeal, RiskLevel } from '../models/index.js';
import { CreateSubstituteMealInput } from '../schemas/index.js';

const substituteMealRepo = new SubstituteMealRepository();
const mealRouteRepo = new MealRouteRepository();

export class SubstituteMealService {
  async getAll(limit = 50, offset = 0): Promise<SubstituteMeal[]> {
    return substituteMealRepo.findAll(limit, offset);
  }

  async getById(id: number): Promise<SubstituteMeal | null> {
    return substituteMealRepo.findById(id);
  }

  async getByMealOrderId(mealOrderId: number): Promise<SubstituteMeal[]> {
    return substituteMealRepo.findByMealOrderId(mealOrderId);
  }

  async create(input: CreateSubstituteMealInput): Promise<SubstituteMeal> {
    const substituteNo = `SM-${Date.now()}-${uuidv4().substring(0, 8)}`;
    
    const hitRules = this.calculateHitRules(input);
    const exceptionTags = this.detectExceptions(input);
    
    const substitute = await substituteMealRepo.create({
      substitute_no: substituteNo,
      meal_order_id: input.meal_order_id,
      original_meal: input.original_meal,
      substitute_meal: input.substitute_meal,
      input_params: input.input_params,
      output_result: JSON.stringify({ matched: true }),
      hit_rules: JSON.stringify(hitRules),
      exception_tags: exceptionTags,
      calculated_at: new Date()
    });

    if (input.meal_order_id && exceptionTags.includes('送错')) {
      await this.checkConsecutiveErrors(input.meal_order_id);
    }

    return substitute;
  }

  private calculateHitRules(input: CreateSubstituteMealInput): string[] {
    const rules: string[] = [];
    
    if (input.original_meal && input.substitute_meal) {
      rules.push('餐食替换规则-基础匹配');
    }
    
    if (input.input_params) {
      try {
        const params = JSON.parse(input.input_params);
        if (params.urgent) {
          rules.push('紧急替换规则-优先处理');
        }
        if (params.diet_restriction) {
          rules.push('忌口适配规则-严格匹配');
        }
      } catch {
        rules.push('默认替换规则');
      }
    }
    
    return rules;
  }

  private detectExceptions(input: CreateSubstituteMealInput): string[] {
    const exceptions: string[] = [];
    
    if (input.input_params) {
      try {
        const params = JSON.parse(input.input_params);
        if (params.wrong_delivery) {
          exceptions.push('送错');
        }
        if (params.diet_mismatch) {
          exceptions.push('忌口不匹配');
        }
        if (params.quantity_error) {
          exceptions.push('数量错误');
        }
      } catch {
        // ignore
      }
    }
    
    return exceptions;
  }

  private async checkConsecutiveErrors(mealOrderId: number): Promise<void> {
    const errorCount = await substituteMealRepo.countConsecutiveErrors(mealOrderId);
    
    if (errorCount >= 2) {
      const routes = await mealRouteRepo.findAll(10, 0);
      for (const route of routes) {
        if (route.risk_level !== RiskLevel.HIGH && route.risk_level !== RiskLevel.CRITICAL) {
          await mealRouteRepo.update(route.id, { risk_level: RiskLevel.HIGH });
        }
      }
    }
  }

  async count(): Promise<number> {
    return substituteMealRepo.count();
  }
}
