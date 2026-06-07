import { writable, derived, get } from 'svelte/store';
import type { MealOrder, DietTag, MealRoute } from '../types/index';
import { mealOrdersApi, dietTagsApi, mealRoutesApi } from '../services/api';

function createMealOrdersStore() {
  const { subscribe, set, update } = writable<MealOrder[]>([]);
  
  return {
    subscribe,
    load: async (params?: { limit?: number; status?: string }) => {
      const orders = await mealOrdersApi.getAll(params);
      set(orders);
    },
    add: (order: MealOrder) => {
      update(orders => [order, ...orders]);
    },
    updateOne: (id: number, data: Partial<MealOrder>) => {
      update(orders => orders.map(o => o.id === id ? { ...o, ...data } : o));
    },
    remove: (id: number) => {
      update(orders => orders.filter(o => o.id !== id));
    },
    reset: () => set([])
  };
}

function createDietTagsStore() {
  const { subscribe, set, update } = writable<DietTag[]>([]);
  
  return {
    subscribe,
    load: async (params?: { limit?: number }) => {
      const tags = await dietTagsApi.getAll(params);
      set(tags);
    },
    add: (tag: DietTag) => {
      update(tags => [tag, ...tags]);
    },
    updateOne: (id: number, data: Partial<DietTag>) => {
      update(tags => tags.map(t => t.id === id ? { ...t, ...data } : t));
    },
    remove: (id: number) => {
      update(tags => tags.filter(t => t.id !== id));
    },
    reset: () => set([])
  };
}

function createMealRoutesStore() {
  const { subscribe, set, update } = writable<MealRoute[]>([]);
  
  return {
    subscribe,
    load: async (params?: { limit?: number; status?: string }) => {
      const routes = await mealRoutesApi.getAll(params);
      set(routes);
    },
    add: (route: MealRoute) => {
      update(routes => [route, ...routes]);
    },
    updateOne: (id: number, data: Partial<MealRoute>) => {
      update(routes => routes.map(r => r.id === id ? { ...r, ...data } : r));
    },
    remove: (id: number) => {
      update(routes => routes.filter(r => r.id !== id));
    },
    reset: () => set([])
  };
}

function createLoadingStore() {
  const { subscribe, set, update } = writable<boolean>(false);
  
  return {
    subscribe,
    start: () => set(true),
    stop: () => set(false),
    toggle: () => update(v => !v)
  };
}

function createErrorStore() {
  const { subscribe, set, update } = writable<string | null>(null);
  
  return {
    subscribe,
    set: (error: string | null) => set(error),
    clear: () => set(null)
  };
}

export const mealOrders = createMealOrdersStore();
export const dietTags = createDietTagsStore();
export const mealRoutes = createMealRoutesStore();
export const loading = createLoadingStore();
export const error = createErrorStore();

export const pendingOrders = derived(mealOrders, $orders => 
  $orders.filter(o => o.status === 'pending')
);

export const exceptionOrders = derived(mealOrders, $orders => 
  $orders.filter(o => o.status === 'exception')
);

export const ordersByStatus = derived(mealOrders, $orders => {
  const grouped: Record<string, MealOrder[]> = {};
  for (const order of $orders) {
    if (!grouped[order.status]) {
      grouped[order.status] = [];
    }
    grouped[order.status].push(order);
  }
  return grouped;
});
