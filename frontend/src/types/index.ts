export interface MealOrder {
  id: number;
  order_no: string;
  name: string;
  responsible_person: string | null;
  status: string;
  station: string | null;
  meal_type: string | null;
  priority_score: number;
  created_at: string;
  updated_at: string;
  diet_tags?: DietTag[];
}

export interface DietTag {
  id: number;
  tag_no: string;
  name: string;
  description: string | null;
  responsible_person: string | null;
  status: string;
  category: string | null;
  severity_level: number;
  created_at: string;
  updated_at: string;
}

export interface MealRoute {
  id: number;
  route_no: string;
  version: number;
  source: string | null;
  deadline: string | null;
  confirmer: string | null;
  risk_level: string;
  stations: string[];
  status: string;
  snapshot: string | null;
  created_at: string;
  updated_at: string;
}

export interface StationReceipt {
  id: number;
  receipt_no: string;
  meal_order_id: number | null;
  trigger_reason: string | null;
  handler: string | null;
  conclusion: string | null;
  evidence_snapshot: string | null;
  status: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubstituteMeal {
  id: number;
  substitute_no: string;
  meal_order_id: number | null;
  original_meal: string | null;
  substitute_meal: string | null;
  input_params: string | null;
  output_result: string | null;
  hit_rules: string | null;
  exception_tags: string[];
  calculated_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface KitchenBatch {
  id: number;
  batch_no: string;
  kitchen_name: string | null;
  meal_count: number;
  input_params: string | null;
  output_result: string | null;
  hit_rules: string | null;
  exception_tags: string[];
  calculated_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ExceptionFeedback {
  id: number;
  feedback_no: string;
  exception_type: string | null;
  description: string | null;
  input_params: string | null;
  output_result: string | null;
  hit_rules: string | null;
  exception_tags: string[];
  calculated_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface RuleConfig {
  id: number;
  rule_no: string;
  name: string;
  description: string | null;
  input_params: string | null;
  output_result: string | null;
  hit_rules: string | null;
  exception_tags: string[];
  calculated_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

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

export interface PriorityResult {
  score: number;
  level: string;
  hit_rules: string[];
  deductions: { reason: string; points: number }[];
  suggestions: string[];
}

export interface CreateMealOrderInput {
  name: string;
  responsible_person?: string;
  station?: string;
  meal_type?: string;
  diet_tag_ids?: number[];
}

export interface CreateDietTagInput {
  tag_no?: string;
  name: string;
  description?: string;
  responsible_person?: string;
  category?: string;
  severity_level?: number;
}

export interface CalculatePriorityInput {
  diet_hit_rate: number;
  delivery_on_time_rate: number;
  receipt_diff_rate: number;
  status_duration_hours?: number;
  exception_count?: number;
}

export const MealOrderStatus = {
  PENDING: 'pending',
  CHECKING: 'checking',
  ROUTING: 'routing',
  DELIVERING: 'delivering',
  RECEIVED: 'received',
  EXCEPTION: 'exception',
  ARCHIVED: 'archived'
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

export const statusLabels: Record<string, string> = {
  pending: '待核对',
  checking: '核对中',
  routing: '路线安排',
  delivering: '配送中',
  received: '已签收',
  exception: '异常',
  archived: '已归档',
  draft: '草稿',
  confirmed: '已确认',
  in_progress: '进行中',
  completed: '已完成',
  open: '待处理',
  closed: '已关闭',
  processing: '处理中'
};

export const riskLevelLabels: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  critical: '严重'
};

export const categoryLabels: Record<string, string> = {
  '疾病相关': '疾病相关',
  '饮食形态': '饮食形态',
  '营养强化': '营养强化',
  '饮食偏好': '饮食偏好',
  '过敏原': '过敏原'
};
