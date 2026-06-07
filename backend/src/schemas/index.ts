import { z } from 'zod';

export const MealOrderStatus = {
  PENDING: 'pending',
  CHECKING: 'checking',
  ROUTING: 'routing',
  DELIVERING: 'delivering',
  RECEIVED: 'received',
  EXCEPTION: 'exception',
  ARCHIVED: 'archived'
} as const;

export const DietTagStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
} as const;

export const MealRouteStatus = {
  DRAFT: 'draft',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
} as const;

export const RiskLevel = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

export const StationReceiptStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CLOSED: 'closed'
} as const;

export const createMealOrderSchema = z.object({
  name: z.string().min(1).max(200),
  responsible_person: z.string().max(100).optional(),
  station: z.string().max(100).optional(),
  meal_type: z.string().max(50).optional(),
  diet_tag_ids: z.array(z.number()).optional()
});

export const updateMealOrderSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  responsible_person: z.string().max(100).optional(),
  station: z.string().max(100).optional(),
  meal_type: z.string().max(50).optional(),
  status: z.string().optional(),
  diet_tag_ids: z.array(z.number()).optional()
});

export const transitionMealOrderSchema = z.object({
  status: z.string(),
  operator: z.string().max(100).optional()
});

export const createDietTagSchema = z.object({
  tag_no: z.string().max(50),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  responsible_person: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
  severity_level: z.number().min(1).max(5).optional()
});

export const createMealRouteSchema = z.object({
  route_no: z.string().max(50),
  source: z.string().max(100).optional(),
  deadline: z.string().optional(),
  confirmer: z.string().max(100).optional(),
  risk_level: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  stations: z.array(z.string()).optional()
});

export const confirmMealRouteSchema = z.object({
  confirmer: z.string().max(100)
});

export const createStationReceiptSchema = z.object({
  meal_order_id: z.number().optional(),
  trigger_reason: z.string().max(200).optional(),
  handler: z.string().max(100).optional(),
  conclusion: z.string().optional(),
  evidence_snapshot: z.string().optional()
});

export const createSubstituteMealSchema = z.object({
  meal_order_id: z.number().optional(),
  original_meal: z.string().max(200).optional(),
  substitute_meal: z.string().max(200).optional(),
  input_params: z.string().optional()
});

export const calculatePrioritySchema = z.object({
  diet_hit_rate: z.number().min(0).max(100),
  delivery_on_time_rate: z.number().min(0).max(100),
  receipt_diff_rate: z.number().min(0).max(100),
  status_duration_hours: z.number().min(0).optional(),
  exception_count: z.number().min(0).optional()
});

export const batchImportSchema = z.object({
  entity_type: z.enum(['meal_orders', 'diet_tags', 'meal_routes']),
  data: z.array(z.record(z.unknown()))
});

export type CreateMealOrderInput = z.infer<typeof createMealOrderSchema>;
export type UpdateMealOrderInput = z.infer<typeof updateMealOrderSchema>;
export type TransitionMealOrderInput = z.infer<typeof transitionMealOrderSchema>;
export type CreateDietTagInput = z.infer<typeof createDietTagSchema>;
export type CreateMealRouteInput = z.infer<typeof createMealRouteSchema>;
export type ConfirmMealRouteInput = z.infer<typeof confirmMealRouteSchema>;
export type CreateStationReceiptInput = z.infer<typeof createStationReceiptSchema>;
export type CreateSubstituteMealInput = z.infer<typeof createSubstituteMealSchema>;
export type CalculatePriorityInput = z.infer<typeof calculatePrioritySchema>;
export type BatchImportInput = z.infer<typeof batchImportSchema>;
