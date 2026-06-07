export interface MealOrder {
  id: number;
  order_no: string;
  name: string;
  responsible_person: string | null;
  status: string;
  station: string | null;
  meal_type: string | null;
  priority_score: number;
  created_at: Date;
  updated_at: Date;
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
  created_at: Date;
  updated_at: Date;
}

export interface MealRoute {
  id: number;
  route_no: string;
  version: number;
  source: string | null;
  deadline: Date | null;
  confirmer: string | null;
  risk_level: string;
  stations: string[];
  status: string;
  snapshot: string | null;
  created_at: Date;
  updated_at: Date;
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
  closed_at: Date | null;
  created_at: Date;
  updated_at: Date;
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
  calculated_at: Date | null;
  status: string;
  created_at: Date;
  updated_at: Date;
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
  calculated_at: Date | null;
  status: string;
  created_at: Date;
  updated_at: Date;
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
  calculated_at: Date | null;
  status: string;
  created_at: Date;
  updated_at: Date;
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
  calculated_at: Date | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface RouteSnapshot {
  id: number;
  route_id: number;
  version: number;
  snapshot_data: string;
  operator: string | null;
  created_at: Date;
}

export interface OperationLog {
  id: number;
  entity_type: string;
  entity_id: number;
  action: string;
  old_value: string | null;
  new_value: string | null;
  operator: string | null;
  created_at: Date;
}
