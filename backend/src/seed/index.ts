import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/meal_delivery'
});

const dietTags = [
  { tag_no: 'DT-001', name: '糖尿病餐', description: '低糖、低GI饮食', category: '疾病相关', severity_level: 5, responsible_person: '张护士' },
  { tag_no: 'DT-002', name: '低盐餐', description: '每日钠摄入<2000mg', category: '疾病相关', severity_level: 4, responsible_person: '李护士' },
  { tag_no: 'DT-003', name: '流质饮食', description: '仅限流质食物', category: '饮食形态', severity_level: 3, responsible_person: '王护士' },
  { tag_no: 'DT-004', name: '半流质饮食', description: '半流质、易消化', category: '饮食形态', severity_level: 3, responsible_person: '张护士' },
  { tag_no: 'DT-005', name: '低脂餐', description: '脂肪含量<30g/日', category: '疾病相关', severity_level: 4, responsible_person: '李护士' },
  { tag_no: 'DT-006', name: '高蛋白餐', description: '蛋白质强化饮食', category: '营养强化', severity_level: 2, responsible_person: '王护士' },
  { tag_no: 'DT-007', name: '素食餐', description: '不含肉类', category: '饮食偏好', severity_level: 2, responsible_person: '张护士' },
  { tag_no: 'DT-008', name: '过敏原-花生', description: '不含花生及制品', category: '过敏原', severity_level: 5, responsible_person: '李护士' },
  { tag_no: 'DT-009', name: '过敏原-海鲜', description: '不含海鲜类', category: '过敏原', severity_level: 5, responsible_person: '王护士' },
  { tag_no: 'DT-010', name: '过敏原-牛奶', description: '不含乳制品', category: '过敏原', severity_level: 4, responsible_person: '张护士' },
  { tag_no: 'DT-011', name: '软食', description: '质地柔软、易咀嚼', category: '饮食形态', severity_level: 2, responsible_person: '李护士' },
  { tag_no: 'DT-012', name: '低嘌呤餐', description: '痛风患者专用', category: '疾病相关', severity_level: 4, responsible_person: '王护士' },
];

const mealOrders = [
  { order_no: 'MO-20240115-001', name: '张三-午餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '午餐', status: 'pending' },
  { order_no: 'MO-20240115-002', name: '李四-午餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '午餐', status: 'checking' },
  { order_no: 'MO-20240115-003', name: '王五-午餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '午餐', status: 'routing' },
  { order_no: 'MO-20240115-004', name: '赵六-午餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '午餐', status: 'delivering' },
  { order_no: 'MO-20240115-005', name: '钱七-午餐', responsible_person: '配送员C', station: '3号楼2层护理站', meal_type: '午餐', status: 'received' },
  { order_no: 'MO-20240115-006', name: '孙八-午餐', responsible_person: '配送员C', station: '3号楼2层护理站', meal_type: '午餐', status: 'exception' },
  { order_no: 'MO-20240115-007', name: '周九-晚餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '晚餐', status: 'pending' },
  { order_no: 'MO-20240115-008', name: '吴十-晚餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '晚餐', status: 'archived' },
  { order_no: 'MO-20240115-009', name: '郑十一-晚餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '晚餐', status: 'pending' },
  { order_no: 'MO-20240115-010', name: '王十二-晚餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '晚餐', status: 'checking' },
  { order_no: 'MO-20240116-001', name: '张三-早餐', responsible_person: '配送员D', station: '1号楼3层护理站', meal_type: '早餐', status: 'archived' },
  { order_no: 'MO-20240116-002', name: '李四-早餐', responsible_person: '配送员D', station: '1号楼3层护理站', meal_type: '早餐', status: 'archived' },
  { order_no: 'MO-20240116-003', name: '王五-早餐', responsible_person: '配送员E', station: '2号楼1层护理站', meal_type: '早餐', status: 'archived' },
  { order_no: 'MO-20240116-004', name: '赵六-早餐', responsible_person: '配送员E', station: '2号楼1层护理站', meal_type: '早餐', status: 'exception' },
  { order_no: 'MO-20240116-005', name: '钱七-早餐', responsible_person: '配送员F', station: '3号楼2层护理站', meal_type: '早餐', status: 'pending' },
  { order_no: 'MO-20240116-006', name: '孙八-早餐', responsible_person: '配送员F', station: '3号楼2层护理站', meal_type: '早餐', status: 'checking' },
  { order_no: 'MO-20240116-007', name: '周九-午餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '午餐', status: 'pending' },
  { order_no: 'MO-20240116-008', name: '吴十-午餐', responsible_person: '配送员A', station: '1号楼3层护理站', meal_type: '午餐', status: 'routing' },
  { order_no: 'MO-20240116-009', name: '郑十一-午餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '午餐', status: 'delivering' },
  { order_no: 'MO-20240116-010', name: '王十二-午餐', responsible_person: '配送员B', station: '2号楼1层护理站', meal_type: '午餐', status: 'received' },
  { order_no: 'MO-20240117-001', name: '张三-午餐', responsible_person: '配送员C', station: '1号楼3层护理站', meal_type: '午餐', status: 'pending' },
  { order_no: 'MO-20240117-002', name: '李四-午餐', responsible_person: '配送员C', station: '1号楼3层护理站', meal_type: '午餐', status: 'exception' },
  { order_no: 'MO-20240117-003', name: '王五-午餐', responsible_person: '配送员D', station: '2号楼1层护理站', meal_type: '午餐', status: 'archived' },
  { order_no: 'MO-20240117-004', name: '赵六-午餐', responsible_person: '配送员D', station: '2号楼1层护理站', meal_type: '午餐', status: 'archived' },
  { order_no: 'MO-20240117-005', name: '钱七-晚餐', responsible_person: '配送员E', station: '3号楼2层护理站', meal_type: '晚餐', status: 'pending' },
  { order_no: 'MO-20240117-006', name: '孙八-晚餐', responsible_person: '配送员E', station: '3号楼2层护理站', meal_type: '晚餐', status: 'checking' },
  { order_no: 'MO-20240117-007', name: '周九-晚餐', responsible_person: '配送员F', station: '1号楼3层护理站', meal_type: '晚餐', status: 'routing' },
  { order_no: 'MO-20240117-008', name: '吴十-晚餐', responsible_person: '配送员F', station: '1号楼3层护理站', meal_type: '晚餐', status: 'delivering' },
  { order_no: 'MO-20240117-009', name: '郑十一-晚餐', responsible_person: '配送员A', station: '2号楼1层护理站', meal_type: '晚餐', status: 'received' },
  { order_no: 'MO-20240117-010', name: '王十二-晚餐', responsible_person: '配送员A', station: '2号楼1层护理站', meal_type: '晚餐', status: 'archived' },
];

const mealRoutes = [
  { route_no: 'MR-20240115-001', version: 1, source: '系统自动生成', deadline: '2024-01-15 11:30:00', confirmer: '调度员A', risk_level: 'low', stations: ['1号楼3层护理站', '2号楼1层护理站'], status: 'confirmed' },
  { route_no: 'MR-20240115-002', version: 2, source: '手动调整', deadline: '2024-01-15 17:30:00', confirmer: '调度员B', risk_level: 'medium', stations: ['1号楼3层护理站', '3号楼2层护理站'], status: 'confirmed' },
  { route_no: 'MR-20240115-003', version: 1, source: '系统自动生成', deadline: '2024-01-15 11:30:00', confirmer: null, risk_level: 'high', stations: ['2号楼1层护理站'], status: 'draft' },
  { route_no: 'MR-20240116-001', version: 1, source: '系统自动生成', deadline: '2024-01-16 07:30:00', confirmer: '调度员A', risk_level: 'low', stations: ['1号楼3层护理站', '2号楼1层护理站', '3号楼2层护理站'], status: 'completed' },
  { route_no: 'MR-20240116-002', version: 3, source: '手动调整', deadline: '2024-01-16 11:30:00', confirmer: '调度员B', risk_level: 'critical', stations: ['1号楼3层护理站'], status: 'in_progress' },
  { route_no: 'MR-20240116-003', version: 1, source: '系统自动生成', deadline: '2024-01-16 17:30:00', confirmer: null, risk_level: 'medium', stations: ['2号楼1层护理站', '3号楼2层护理站'], status: 'draft' },
  { route_no: 'MR-20240117-001', version: 2, source: '手动调整', deadline: '2024-01-17 11:30:00', confirmer: '调度员A', risk_level: 'low', stations: ['1号楼3层护理站', '2号楼1层护理站'], status: 'confirmed' },
  { route_no: 'MR-20240117-002', version: 1, source: '系统自动生成', deadline: '2024-01-17 17:30:00', confirmer: '调度员B', risk_level: 'high', stations: ['3号楼2层护理站'], status: 'confirmed' },
];

const stationReceipts = [
  { receipt_no: 'SR-20240115-001', meal_order_id: 6, trigger_reason: '忌口标签遗漏', handler: '护理站负责人A', conclusion: '已补充忌口标签证据', evidence_snapshot: '{"photo": "evidence_001.jpg", "note": "患者确认糖尿病餐"}', status: 'closed' },
  { receipt_no: 'SR-20240115-002', meal_order_id: 4, trigger_reason: '配送延迟', handler: '配送员B', conclusion: '因电梯故障延迟10分钟', evidence_snapshot: '{"time": "11:40", "reason": "电梯维修"}', status: 'closed' },
  { receipt_no: 'SR-20240115-003', meal_order_id: 2, trigger_reason: '餐食温度不达标', handler: '护理站负责人B', conclusion: null, evidence_snapshot: '{"temp": "45度", "standard": "60度以上"}', status: 'processing' },
  { receipt_no: 'SR-20240116-001', meal_order_id: 14, trigger_reason: '忌口标签遗漏', handler: null, conclusion: null, evidence_snapshot: null, status: 'pending' },
  { receipt_no: 'SR-20240116-002', meal_order_id: 3, trigger_reason: '数量不符', handler: '配送员E', conclusion: '已补齐缺少的餐食', evidence_snapshot: '{"ordered": 5, "received": 4}', status: 'closed' },
  { receipt_no: 'SR-20240117-001', meal_order_id: 22, trigger_reason: '送错餐食', handler: '护理站负责人A', conclusion: '已更换正确餐食', evidence_snapshot: '{"wrong": "普通餐", "correct": "糖尿病餐"}', status: 'closed' },
  { receipt_no: 'SR-20240117-002', meal_order_id: 5, trigger_reason: '包装破损', handler: null, conclusion: null, evidence_snapshot: '{"photo": "damage_001.jpg"}', status: 'pending' },
];

const substituteMeals = [
  { substitute_no: 'SM-20240115-001', meal_order_id: 6, original_meal: '普通午餐', substitute_meal: '糖尿病餐', input_params: '{"urgent": true, "diet_restriction": "diabetes"}', output_result: '{"matched": true}', hit_rules: '["紧急替换规则-优先处理", "忌口适配规则-严格匹配"]', exception_tags: [], status: 'completed' },
  { substitute_no: 'SM-20240115-002', meal_order_id: 2, original_meal: '普通午餐', substitute_meal: '低盐餐', input_params: '{"urgent": false, "diet_restriction": "low_salt"}', output_result: '{"matched": true}', hit_rules: '["餐食替换规则-基础匹配"]', exception_tags: [], status: 'completed' },
  { substitute_no: 'SM-20240116-001', meal_order_id: 14, original_meal: '普通早餐', substitute_meal: '流质饮食', input_params: '{"urgent": true, "wrong_delivery": true}', output_result: '{"matched": true}', hit_rules: '["紧急替换规则-优先处理"]', exception_tags: ['送错'], status: 'completed' },
  { substitute_no: 'SM-20240116-002', meal_order_id: 14, original_meal: '流质饮食', substitute_meal: '半流质饮食', input_params: '{"urgent": false, "wrong_delivery": true}', output_result: '{"matched": true}', hit_rules: '["餐食替换规则-基础匹配"]', exception_tags: ['送错'], status: 'completed' },
  { substitute_no: 'SM-20240117-001', meal_order_id: 22, original_meal: '普通午餐', substitute_meal: '糖尿病餐', input_params: '{"urgent": true, "wrong_delivery": true}', output_result: '{"matched": true}', hit_rules: '["紧急替换规则-优先处理", "忌口适配规则-严格匹配"]', exception_tags: ['送错'], status: 'completed' },
  { substitute_no: 'SM-20240117-002', meal_order_id: 1, original_meal: '普通午餐', substitute_meal: '低脂餐', input_params: '{"urgent": false, "diet_restriction": "low_fat"}', output_result: '{"matched": true}', hit_rules: '["餐食替换规则-基础匹配"]', exception_tags: [], status: 'pending' },
];

const kitchenBatchs = [
  { batch_no: 'KB-20240115-001', kitchen_name: '中央厨房A', meal_count: 150, input_params: '{"date": "2024-01-15", "meal_type": "午餐"}', output_result: '{"completed": 148, "pending": 2}', hit_rules: '["批量生产规则"]', exception_tags: [], status: 'completed' },
  { batch_no: 'KB-20240115-002', kitchen_name: '中央厨房B', meal_count: 100, input_params: '{"date": "2024-01-15", "meal_type": "晚餐"}', output_result: '{"completed": 100, "pending": 0}', hit_rules: '["批量生产规则"]', exception_tags: [], status: 'completed' },
  { batch_no: 'KB-20240116-001', kitchen_name: '中央厨房A', meal_count: 180, input_params: '{"date": "2024-01-16", "meal_type": "早餐"}', output_result: '{"completed": 175, "pending": 5}', hit_rules: '["批量生产规则"]', exception_tags: ['数量不足'], status: 'completed' },
  { batch_no: 'KB-20240116-002', kitchen_name: '中央厨房A', meal_count: 160, input_params: '{"date": "2024-01-16", "meal_type": "午餐"}', output_result: '{"completed": 160, "pending": 0}', hit_rules: '["批量生产规则"]', exception_tags: [], status: 'completed' },
  { batch_no: 'KB-20240117-001', kitchen_name: '中央厨房B', meal_count: 120, input_params: '{"date": "2024-01-17", "meal_type": "午餐"}', output_result: '{"completed": 118, "pending": 2}', hit_rules: '["批量生产规则"]', exception_tags: [], status: 'in_progress' },
];

const exceptionFeedbacks = [
  { feedback_no: 'EF-20240115-001', exception_type: '忌口标签遗漏', description: '患者张三的餐食缺少糖尿病餐标签', input_params: '{"patient": "张三", "meal_type": "午餐"}', output_result: '{"resolved": true}', hit_rules: '["忌口标签遗漏规则"]', exception_tags: ['忌口遗漏'], status: 'closed' },
  { feedback_no: 'EF-20240115-002', exception_type: '配送延迟', description: '2号楼配送延迟超过15分钟', input_params: '{"station": "2号楼", "delay_minutes": 15}', output_result: '{"resolved": true}', hit_rules: '["配送时效规则"]', exception_tags: ['延迟'], status: 'closed' },
  { feedback_no: 'EF-20240116-001', exception_type: '送错餐食', description: '将普通餐送给了需要糖尿病餐的患者', input_params: '{"wrong_type": "普通餐", "correct_type": "糖尿病餐"}', output_result: '{"resolved": true}', hit_rules: '["餐食匹配规则"]', exception_tags: ['送错'], status: 'closed' },
  { feedback_no: 'EF-20240116-002', exception_type: '数量错误', description: '订单数量与实际配送数量不符', input_params: '{"ordered": 5, "delivered": 4}', output_result: '{"resolved": true}', hit_rules: '["数量核对规则"]', exception_tags: ['数量错误'], status: 'closed' },
  { feedback_no: 'EF-20240117-001', exception_type: '忌口标签遗漏', description: '患者李四的餐食缺少过敏原标签', input_params: '{"patient": "李四", "allergen": "花生"}', output_result: '{"resolved": false}', hit_rules: '["忌口标签遗漏规则"]', exception_tags: ['忌口遗漏'], status: 'open' },
  { feedback_no: 'EF-20240117-002', exception_type: '餐食质量问题', description: '餐食温度不达标', input_params: '{"temp": 45}', output_result: '{"resolved": false}', hit_rules: '["质量控制规则"]', exception_tags: ['质量问题'], status: 'open' },
];

const ruleConfigs = [
  { rule_no: 'RC-001', name: '忌口标签遗漏规则', description: '当出现忌口标签遗漏时，必须进入异常队列并补充证据', input_params: '{"trigger": "忌口标签遗漏"}', output_result: '{"action": "进入异常队列", "required": "证据字段"}', hit_rules: '["忌口标签遗漏规则"]', exception_tags: ['忌口遗漏'], is_active: true },
  { rule_no: 'RC-002', name: '优先级评分规则', description: '根据多维度指标计算优先级分数', input_params: '{"metrics": ["diet_hit_rate", "delivery_on_time_rate", "receipt_diff_rate"]}', output_result: '{"score": "0-100", "level": "critical/high/medium/low"}', hit_rules: '["优先级评分规则"]', exception_tags: [], is_active: true },
  { rule_no: 'RC-003', name: '关联完整性规则', description: '餐食订单与忌口标签必须关联才能归档', input_params: '{"required_relation": "meal_order_diet_tag"}', output_result: '{"action": "禁止归档"}', hit_rules: '["关联完整性规则"]', exception_tags: ['关联缺失'], is_active: true },
  { rule_no: 'RC-004', name: '配送路线版本规则', description: '配送路线修改必须生成新版本', input_params: '{"trigger": "route_update"}', output_result: '{"action": "创建新版本", "snapshot": true}', hit_rules: '["配送路线版本规则"]', exception_tags: [], is_active: true },
  { rule_no: 'RC-005', name: '替换餐风险规则', description: '连续两次送错提升风险等级', input_params: '{"consecutive_errors": 2}', output_result: '{"action": "提升风险等级", "level": "high"}', hit_rules: '["替换餐风险规则"]', exception_tags: ['送错'], is_active: true },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const tag of dietTags) {
      await client.query(
        `INSERT INTO diet_tags (tag_no, name, description, category, severity_level, responsible_person, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'active')
         ON CONFLICT (tag_no) DO NOTHING`,
        [tag.tag_no, tag.name, tag.description, tag.category, tag.severity_level, tag.responsible_person]
      );
    }

    for (const order of mealOrders) {
      await client.query(
        `INSERT INTO meal_orders (order_no, name, responsible_person, station, meal_type, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (order_no) DO NOTHING`,
        [order.order_no, order.name, order.responsible_person, order.station, order.meal_type, order.status]
      );
    }

    const tagMapping: { [key: string]: number[] } = {
      'MO-20240115-001': [1],
      'MO-20240115-002': [2, 5],
      'MO-20240115-003': [3],
      'MO-20240115-004': [1, 2],
      'MO-20240115-005': [6],
      'MO-20240115-006': [1],
      'MO-20240115-007': [7],
      'MO-20240115-008': [1, 2],
      'MO-20240115-009': [8],
      'MO-20240115-010': [9],
      'MO-20240116-001': [1, 2],
      'MO-20240116-002': [2, 5],
      'MO-20240116-003': [3, 4],
      'MO-20240116-004': [1],
      'MO-20240116-005': [6, 10],
      'MO-20240116-006': [11],
      'MO-20240116-007': [1, 12],
      'MO-20240116-008': [2],
      'MO-20240116-009': [3, 4],
      'MO-20240116-010': [5, 6],
      'MO-20240117-001': [1],
      'MO-20240117-002': [2, 8],
      'MO-20240117-003': [3, 4, 5],
      'MO-20240117-004': [1, 2],
      'MO-20240117-005': [6, 7],
      'MO-20240117-006': [9, 10],
      'MO-20240117-007': [11, 12],
      'MO-20240117-008': [1],
      'MO-20240117-009': [2, 3],
      'MO-20240117-010': [4, 5, 6],
    };

    for (const [orderNo, tagIds] of Object.entries(tagMapping)) {
      const orderResult = await client.query('SELECT id FROM meal_orders WHERE order_no = $1', [orderNo]);
      if (orderResult.rows[0]) {
        for (const tagId of tagIds) {
          await client.query(
            `INSERT INTO meal_order_diet_tags (meal_order_id, diet_tag_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [orderResult.rows[0].id, tagId]
          );
        }
      }
    }

    for (const route of mealRoutes) {
      await client.query(
        `INSERT INTO meal_routes (route_no, version, source, deadline, confirmer, risk_level, stations, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (route_no) DO NOTHING`,
        [route.route_no, route.version, route.source, route.deadline, route.confirmer, route.risk_level, route.stations, route.status]
      );
    }

    for (const receipt of stationReceipts) {
      await client.query(
        `INSERT INTO station_receipts (receipt_no, meal_order_id, trigger_reason, handler, conclusion, evidence_snapshot, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (receipt_no) DO NOTHING`,
        [receipt.receipt_no, receipt.meal_order_id, receipt.trigger_reason, receipt.handler, receipt.conclusion, receipt.evidence_snapshot, receipt.status]
      );
    }

    for (const sub of substituteMeals) {
      await client.query(
        `INSERT INTO substitute_meals (substitute_no, meal_order_id, original_meal, substitute_meal, input_params, output_result, hit_rules, exception_tags, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (substitute_no) DO NOTHING`,
        [sub.substitute_no, sub.meal_order_id, sub.original_meal, sub.substitute_meal, sub.input_params, sub.output_result, sub.hit_rules, sub.exception_tags, sub.status]
      );
    }

    for (const batch of kitchenBatchs) {
      await client.query(
        `INSERT INTO kitchen_batchs (batch_no, kitchen_name, meal_count, input_params, output_result, hit_rules, exception_tags, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (batch_no) DO NOTHING`,
        [batch.batch_no, batch.kitchen_name, batch.meal_count, batch.input_params, batch.output_result, batch.hit_rules, batch.exception_tags, batch.status]
      );
    }

    for (const feedback of exceptionFeedbacks) {
      await client.query(
        `INSERT INTO exception_feedbacks (feedback_no, exception_type, description, input_params, output_result, hit_rules, exception_tags, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (feedback_no) DO NOTHING`,
        [feedback.feedback_no, feedback.exception_type, feedback.description, feedback.input_params, feedback.output_result, feedback.hit_rules, feedback.exception_tags, feedback.status]
      );
    }

    for (const rule of ruleConfigs) {
      await client.query(
        `INSERT INTO rule_configs (rule_no, name, description, input_params, output_result, hit_rules, exception_tags, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (rule_no) DO NOTHING`,
        [rule.rule_no, rule.name, rule.description, rule.input_params, rule.output_result, rule.hit_rules, rule.exception_tags, rule.is_active]
      );
    }

    await client.query('COMMIT');
    console.log('Seed data inserted successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error seeding data:', error);
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
