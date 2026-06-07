import type {
  MealOrder,
  DietTag,
  MealRoute,
  StationReceipt,
  SubstituteMeal,
  KitchenBatch,
  ExceptionFeedback,
  RuleConfig,
  OverviewStatistics,
  DietHitRateStatistics,
  PriorityResult,
  CreateMealOrderInput,
  CreateDietTagInput,
  CalculatePriorityInput
} from '../types/index';

const API_BASE = '/api';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    }
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

export const mealOrdersApi = {
  getAll: (params?: { limit?: number; offset?: number; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.status) searchParams.set('status', params.status);
    const query = searchParams.toString();
    return fetchApi<MealOrder[]>(`/meal-orders${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<MealOrder>(`/meal-orders/${id}`),
  
  create: (data: CreateMealOrderInput) => fetchApi<MealOrder>('/meal-orders', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  update: (id: number, data: Partial<MealOrder>) => fetchApi<MealOrder>(`/meal-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  transition: (id: number, status: string, operator?: string) => fetchApi<MealOrder>(`/meal-orders/${id}/transition`, {
    method: 'POST',
    body: JSON.stringify({ status, operator })
  }),
  
  getCount: () => fetchApi<{ total: number; by_status: { status: string; count: string }[] }>('/meal-orders/count')
};

export const dietTagsApi = {
  getAll: (params?: { limit?: number; offset?: number; category?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.category) searchParams.set('category', params.category);
    const query = searchParams.toString();
    return fetchApi<DietTag[]>(`/diet-tags${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<DietTag>(`/diet-tags/${id}`),
  
  create: (data: CreateDietTagInput) => fetchApi<DietTag>('/diet-tags', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  update: (id: number, data: Partial<DietTag>) => fetchApi<DietTag>(`/diet-tags/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  
  getCount: () => fetchApi<{ total: number; by_category: { category: string; count: string }[] }>('/diet-tags/count')
};

export const mealRoutesApi = {
  getAll: (params?: { limit?: number; offset?: number; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.status) searchParams.set('status', params.status);
    const query = searchParams.toString();
    return fetchApi<MealRoute[]>(`/meal-routes${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<MealRoute>(`/meal-routes/${id}`),
  
  create: (data: Partial<MealRoute>) => fetchApi<MealRoute>('/meal-routes', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  confirm: (id: number, confirmer: string) => fetchApi<MealRoute>(`/meal-routes/${id}/confirm`, {
    method: 'POST',
    body: JSON.stringify({ confirmer })
  }),
  
  getSnapshots: (id: number) => fetchApi<{ id: number; version: number; snapshot_data: string; operator: string; created_at: string }[]>(`/meal-routes/${id}/snapshots`),
  
  getCount: () => fetchApi<{ total: number; by_risk_level: { risk_level: string; count: string }[] }>('/meal-routes/count')
};

export const stationReceiptsApi = {
  getAll: (params?: { limit?: number; offset?: number; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.status) searchParams.set('status', params.status);
    const query = searchParams.toString();
    return fetchApi<StationReceipt[]>(`/station-receipts${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<StationReceipt>(`/station-receipts/${id}`),
  
  create: (data: Partial<StationReceipt>) => fetchApi<StationReceipt>('/station-receipts', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  close: (id: number, conclusion: string, handler: string) => fetchApi<StationReceipt>(`/station-receipts/${id}/close`, {
    method: 'POST',
    body: JSON.stringify({ conclusion, handler })
  })
};

export const substituteMealsApi = {
  getAll: (params?: { limit?: number; offset?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    const query = searchParams.toString();
    return fetchApi<SubstituteMeal[]>(`/substitute-meals${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<SubstituteMeal>(`/substitute-meals/${id}`),
  
  create: (data: Partial<SubstituteMeal>) => fetchApi<SubstituteMeal>('/substitute-meals', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

export const kitchenBatchsApi = {
  getAll: (params?: { limit?: number; offset?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    const query = searchParams.toString();
    return fetchApi<KitchenBatch[]>(`/kitchen-batchs${query ? `?${query}` : ''}`);
  },
  
  create: (data: Partial<KitchenBatch>) => fetchApi<KitchenBatch>('/kitchen-batchs', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

export const exceptionFeedbacksApi = {
  getAll: (params?: { limit?: number; offset?: number; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    if (params?.status) searchParams.set('status', params.status);
    const query = searchParams.toString();
    return fetchApi<ExceptionFeedback[]>(`/exception-feedbacks${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<ExceptionFeedback>(`/exception-feedbacks/${id}`),
  
  create: (data: Partial<ExceptionFeedback>) => fetchApi<ExceptionFeedback>('/exception-feedbacks', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};

export const ruleConfigsApi = {
  getAll: (params?: { limit?: number; offset?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.offset) searchParams.set('offset', String(params.offset));
    const query = searchParams.toString();
    return fetchApi<RuleConfig[]>(`/rule-configs${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchApi<RuleConfig>(`/rule-configs/${id}`)
};

export const statisticsApi = {
  getOverview: () => fetchApi<OverviewStatistics>('/statistics/overview'),
  
  getDietHitRate: () => fetchApi<DietHitRateStatistics>('/statistics/diet-hit-rate'),
  
  getExceptions: () => fetchApi<{ total: number; by_type: { type: string; count: number }[]; recent: ExceptionFeedback[] }>('/statistics/exceptions')
};

export const calculateApi = {
  calculatePriority: (data: CalculatePriorityInput) => fetchApi<PriorityResult>('/calculate/priority', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  
  validateDietTag: (hasDietTags: boolean) => fetchApi<{ valid: boolean; message: string }>('/calculate/validate/diet-tag', {
    method: 'POST',
    body: JSON.stringify({ has_diet_tags: hasDietTags })
  }),
  
  validateEvidence: (triggerReason: string, hasEvidence: boolean) => fetchApi<{ valid: boolean; message: string }>('/calculate/validate/evidence', {
    method: 'POST',
    body: JSON.stringify({ trigger_reason: triggerReason, has_evidence: hasEvidence })
  })
};

export const batchApi = {
  import: (entityType: 'meal_orders' | 'diet_tags' | 'meal_routes', data: Record<string, unknown>[]) => 
    fetchApi<{ success: number; failed: number; errors: string[] }>('/batch/import', {
      method: 'POST',
      body: JSON.stringify({ entity_type: entityType, data })
    }),
  
  export: (entityType: string) => fetchApi<unknown[]>(`/batch/export/${entityType}`)
};
