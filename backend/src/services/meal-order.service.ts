import { v4 as uuidv4 } from 'uuid';
import { MealOrderRepository } from '../repositories/meal-order.repository.js';
import { OperationLogRepository } from '../repositories/operation-log.repository.js';
import { MealOrder, MealOrderStatus } from '../models/index.js';
import { CreateMealOrderInput, UpdateMealOrderInput, TransitionMealOrderInput } from '../schemas/index.js';

const mealOrderRepo = new MealOrderRepository();
const logRepo = new OperationLogRepository();

export class MealOrderService {
  async getAll(limit = 50, offset = 0): Promise<MealOrder[]> {
    const orders = await mealOrderRepo.findAll(limit, offset);
    for (const order of orders) {
      order.diet_tags = await mealOrderRepo.getDietTags(order.id);
    }
    return orders;
  }

  async getById(id: number): Promise<MealOrder | null> {
    const order = await mealOrderRepo.findById(id);
    if (order) {
      order.diet_tags = await mealOrderRepo.getDietTags(order.id);
    }
    return order;
  }

  async getByStatus(status: string): Promise<MealOrder[]> {
    const orders = await mealOrderRepo.findByStatus(status);
    for (const order of orders) {
      order.diet_tags = await mealOrderRepo.getDietTags(order.id);
    }
    return orders;
  }

  async create(input: CreateMealOrderInput): Promise<MealOrder> {
    const orderNo = `MO-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const order = await mealOrderRepo.create({
      order_no: orderNo,
      name: input.name,
      responsible_person: input.responsible_person,
      station: input.station,
      meal_type: input.meal_type,
      status: MealOrderStatus.PENDING
    });

    if (input.diet_tag_ids && input.diet_tag_ids.length > 0) {
      for (const tagId of input.diet_tag_ids) {
        await mealOrderRepo.addDietTag(order.id, tagId);
      }
    }

    order.diet_tags = await mealOrderRepo.getDietTags(order.id);
    return order;
  }

  async update(id: number, input: UpdateMealOrderInput): Promise<MealOrder | null> {
    const oldOrder = await mealOrderRepo.findById(id);
    if (!oldOrder) {
      return null;
    }

    const updatedOrder = await mealOrderRepo.update(id, {
      name: input.name,
      responsible_person: input.responsible_person,
      station: input.station,
      meal_type: input.meal_type,
      status: input.status
    });

    if (input.diet_tag_ids !== undefined) {
      await mealOrderRepo.clearDietTags(id);
      for (const tagId of input.diet_tag_ids) {
        await mealOrderRepo.addDietTag(id, tagId);
      }
    }

    if (updatedOrder) {
      await logRepo.create({
        entity_type: 'meal_order',
        entity_id: id,
        action: 'update',
        old_value: JSON.stringify(oldOrder),
        new_value: JSON.stringify(updatedOrder)
      });
      updatedOrder.diet_tags = await mealOrderRepo.getDietTags(id);
    }

    return updatedOrder;
  }

  async transition(id: number, input: TransitionMealOrderInput): Promise<MealOrder | null> {
    const oldOrder = await mealOrderRepo.findById(id);
    if (!oldOrder) {
      return null;
    }

    if (input.status === MealOrderStatus.ARCHIVED) {
      const hasDietTags = await mealOrderRepo.hasDietTags(id);
      if (!hasDietTags) {
        throw new Error('餐食订单与忌口标签之间缺少关联，禁止进入最终归档状态');
      }
    }

    const updatedOrder = await mealOrderRepo.update(id, { status: input.status });

    if (updatedOrder) {
      await logRepo.create({
        entity_type: 'meal_order',
        entity_id: id,
        action: 'transition',
        old_value: JSON.stringify({ status: oldOrder.status }),
        new_value: JSON.stringify({ status: input.status }),
        operator: input.operator
      });
      updatedOrder.diet_tags = await mealOrderRepo.getDietTags(id);
    }

    return updatedOrder;
  }

  async updatePriorityScore(id: number, score: number): Promise<void> {
    await mealOrderRepo.updatePriorityScore(id, score);
  }

  async count(): Promise<number> {
    return mealOrderRepo.count();
  }

  async countByStatus(): Promise<{ status: string; count: string }[]> {
    return mealOrderRepo.countByStatus();
  }
}
