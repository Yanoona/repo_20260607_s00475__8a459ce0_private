import { v4 as uuidv4 } from 'uuid';
import { MealRouteRepository } from '../repositories/meal-route.repository.js';
import { OperationLogRepository } from '../repositories/operation-log.repository.js';
import { MealRoute, MealRouteStatus, RiskLevel } from '../models/index.js';
import { CreateMealRouteInput, ConfirmMealRouteInput } from '../schemas/index.js';

const mealRouteRepo = new MealRouteRepository();
const logRepo = new OperationLogRepository();

export class MealRouteService {
  async getAll(limit = 50, offset = 0): Promise<MealRoute[]> {
    return mealRouteRepo.findAll(limit, offset);
  }

  async getById(id: number): Promise<MealRoute | null> {
    return mealRouteRepo.findById(id);
  }

  async getByStatus(status: string): Promise<MealRoute[]> {
    return mealRouteRepo.findByStatus(status);
  }

  async create(input: CreateMealRouteInput): Promise<MealRoute> {
    const routeNo = input.route_no || `MR-${Date.now()}-${uuidv4().substring(0, 8)}`;
    return mealRouteRepo.create({
      route_no: routeNo,
      source: input.source,
      deadline: input.deadline ? new Date(input.deadline) : undefined,
      confirmer: input.confirmer,
      risk_level: input.risk_level,
      stations: input.stations
    });
  }

  async confirm(id: number, input: ConfirmMealRouteInput): Promise<MealRoute | null> {
    const oldRoute = await mealRouteRepo.findById(id);
    if (!oldRoute) {
      return null;
    }

    const snapshotData = JSON.stringify(oldRoute);
    await mealRouteRepo.createSnapshot(id, oldRoute.version, snapshotData, input.confirmer);

    const newVersion = oldRoute.version + 1;
    const updatedRoute = await mealRouteRepo.update(id, {
      version: newVersion,
      confirmer: input.confirmer,
      status: MealRouteStatus.CONFIRMED,
      snapshot: snapshotData
    });

    if (updatedRoute) {
      await logRepo.create({
        entity_type: 'meal_route',
        entity_id: id,
        action: 'confirm',
        old_value: JSON.stringify({ version: oldRoute.version, status: oldRoute.status }),
        new_value: JSON.stringify({ version: newVersion, status: MealRouteStatus.CONFIRMED }),
        operator: input.confirmer
      });
    }

    return updatedRoute;
  }

  async updateVersion(id: number, data: Partial<MealRoute>, operator?: string): Promise<MealRoute | null> {
    const oldRoute = await mealRouteRepo.findById(id);
    if (!oldRoute) {
      return null;
    }

    const snapshotData = JSON.stringify(oldRoute);
    await mealRouteRepo.createSnapshot(id, oldRoute.version, snapshotData, operator);

    const newVersion = oldRoute.version + 1;
    const updatedRoute = await mealRouteRepo.update(id, {
      ...data,
      version: newVersion
    });

    if (updatedRoute) {
      await logRepo.create({
        entity_type: 'meal_route',
        entity_id: id,
        action: 'update_version',
        old_value: JSON.stringify({ version: oldRoute.version }),
        new_value: JSON.stringify({ version: newVersion }),
        operator
      });
    }

    return updatedRoute;
  }

  async getSnapshots(id: number) {
    return mealRouteRepo.getSnapshots(id);
  }

  async count(): Promise<number> {
    return mealRouteRepo.count();
  }

  async countByRiskLevel(): Promise<{ risk_level: string; count: string }[]> {
    return mealRouteRepo.countByRiskLevel();
  }
}
