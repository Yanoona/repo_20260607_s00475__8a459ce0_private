import { v4 as uuidv4 } from 'uuid';
import { StationReceiptRepository } from '../repositories/station-receipt.repository.js';
import { StationReceipt, StationReceiptStatus } from '../models/index.js';
import { CreateStationReceiptInput } from '../schemas/index.js';

const stationReceiptRepo = new StationReceiptRepository();

export class StationReceiptService {
  async getAll(limit = 50, offset = 0): Promise<StationReceipt[]> {
    return stationReceiptRepo.findAll(limit, offset);
  }

  async getById(id: number): Promise<StationReceipt | null> {
    return stationReceiptRepo.findById(id);
  }

  async getByMealOrderId(mealOrderId: number): Promise<StationReceipt[]> {
    return stationReceiptRepo.findByMealOrderId(mealOrderId);
  }

  async getByStatus(status: string): Promise<StationReceipt[]> {
    return stationReceiptRepo.findByStatus(status);
  }

  async create(input: CreateStationReceiptInput): Promise<StationReceipt> {
    const receiptNo = `SR-${Date.now()}-${uuidv4().substring(0, 8)}`;
    
    if (input.trigger_reason?.includes('忌口标签遗漏')) {
      if (!input.evidence_snapshot) {
        throw new Error('忌口标签遗漏时必须补充至少一个证据字段');
      }
    }

    return stationReceiptRepo.create({
      receipt_no: receiptNo,
      meal_order_id: input.meal_order_id,
      trigger_reason: input.trigger_reason,
      handler: input.handler,
      conclusion: input.conclusion,
      evidence_snapshot: input.evidence_snapshot
    });
  }

  async close(id: number, conclusion: string, handler: string): Promise<StationReceipt | null> {
    return stationReceiptRepo.update(id, {
      status: StationReceiptStatus.CLOSED,
      conclusion,
      handler,
      closed_at: new Date()
    });
  }

  async count(): Promise<number> {
    return stationReceiptRepo.count();
  }

  async countByStatus(): Promise<{ status: string; count: string }[]> {
    return stationReceiptRepo.countByStatus();
  }
}
