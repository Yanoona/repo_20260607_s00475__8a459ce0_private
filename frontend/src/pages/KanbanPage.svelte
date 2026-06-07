<script lang="ts">
  import { onMount } from 'svelte';
  import { mealOrdersApi } from '../services/api';
  import type { MealOrder } from '../types/index';
  import { statusLabels, MealOrderStatus } from '../types/index';

  let orders: MealOrder[] = [];
  let loading = true;
  let selectedOrder: MealOrder | null = null;

  const columns = [
    { status: 'pending', label: '待核对', color: '#faad14' },
    { status: 'checking', label: '核对中', color: '#1890ff' },
    { status: 'routing', label: '路线安排', color: '#722ed1' },
    { status: 'delivering', label: '配送中', color: '#13c2c2' },
    { status: 'received', label: '已签收', color: '#52c41a' },
    { status: 'exception', label: '异常', color: '#ff4d4f' }
  ];

  onMount(async () => {
    try {
      orders = await mealOrdersApi.getAll({ limit: 100 });
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      loading = false;
    }
  });

  function getOrdersByStatus(status: string): MealOrder[] {
    return orders.filter(o => o.status === status);
  }

  async function moveOrder(order: MealOrder, newStatus: string) {
    try {
      await mealOrdersApi.transition(order.id, newStatus, '操作员');
      orders = await mealOrdersApi.getAll({ limit: 100 });
    } catch (error) {
      console.error('Failed to move order:', error);
      alert((error as Error).message);
    }
  }

  function selectOrder(order: MealOrder) {
    selectedOrder = order;
  }

  function getPriorityClass(score: number): string {
    if (score < 60) return 'priority-critical';
    if (score < 75) return 'priority-high';
    if (score < 90) return 'priority-medium';
    return 'priority-low';
  }
</script>

<div class="container">
  <h2 class="page-title">流转看板</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="kanban-board">
      {#each columns as column}
        <div class="kanban-column">
          <div class="kanban-column-header" style="border-left: 4px solid {column.color}">
            <span class="column-title">{column.label}</span>
            <span class="column-count">{getOrdersByStatus(column.status).length}</span>
          </div>
          
          <div class="kanban-cards">
            {#each getOrdersByStatus(column.status) as order}
              <div class="kanban-card" on:click={() => selectOrder(order)}>
                <div class="card-header-row">
                  <span class="order-no">{order.order_no}</span>
                  <span class="priority {getPriorityClass(order.priority_score)}">
                    {order.priority_score.toFixed(0)}
                  </span>
                </div>
                <div class="card-name">{order.name}</div>
                <div class="card-station">{order.station || '-'}</div>
                <div class="card-tags">
                  {#if order.diet_tags && order.diet_tags.length > 0}
                    {#each order.diet_tags.slice(0, 2) as tag}
                      <span class="mini-tag">{tag.name}</span>
                    {/each}
                    {#if order.diet_tags.length > 2}
                      <span class="mini-tag">+{order.diet_tags.length - 2}</span>
                    {/if}
                  {/if}
                </div>
                <div class="card-actions">
                  {#if column.status === 'pending'}
                    <button class="btn btn-primary btn-sm" on:click|stopPropagation={() => moveOrder(order, 'checking')}>
                      开始核对
                    </button>
                  {/if}
                  {#if column.status === 'checking'}
                    <button class="btn btn-primary btn-sm" on:click|stopPropagation={() => moveOrder(order, 'routing')}>
                      安排路线
                    </button>
                  {/if}
                  {#if column.status === 'routing'}
                    <button class="btn btn-primary btn-sm" on:click|stopPropagation={() => moveOrder(order, 'delivering')}>
                      开始配送
                    </button>
                  {/if}
                  {#if column.status === 'delivering'}
                    <button class="btn btn-success btn-sm" on:click|stopPropagation={() => moveOrder(order, 'received')}>
                      确认签收
                    </button>
                  {/if}
                  {#if column.status === 'exception'}
                    <button class="btn btn-warning btn-sm" on:click|stopPropagation={() => moveOrder(order, 'checking')}>
                      重新处理
                    </button>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

{#if selectedOrder}
  <div class="drawer-overlay" on:click={() => selectedOrder = null}></div>
  <div class="drawer open">
    <div class="drawer-header">
      <h3>订单详情</h3>
      <button class="btn btn-secondary btn-sm" on:click={() => selectedOrder = null}>关闭</button>
    </div>
    <div class="drawer-body">
      <div class="detail-section">
        <h4>基本信息</h4>
        <div class="detail-item">
          <span class="detail-label">订单编号:</span>
          <span>{selectedOrder.order_no}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">名称:</span>
          <span>{selectedOrder.name}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">负责人:</span>
          <span>{selectedOrder.responsible_person || '-'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">护理站:</span>
          <span>{selectedOrder.station || '-'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">优先级分:</span>
          <span class="priority {getPriorityClass(selectedOrder.priority_score)}">
            {selectedOrder.priority_score.toFixed(1)}
          </span>
        </div>
      </div>

      <div class="detail-section">
        <h4>忌口标签</h4>
        {#if selectedOrder.diet_tags && selectedOrder.diet_tags.length > 0}
          <div class="tag-list">
            {#each selectedOrder.diet_tags as tag}
              <span class="tag tag-blue">{tag.name}</span>
            {/each}
          </div>
        {:else}
          <span class="tag tag-red">无标签</span>
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .page-title {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 24px;
  }

  .loading {
    text-align: center;
    padding: 40px;
    color: var(--text-secondary);
  }

  .kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding-bottom: 16px;
    min-height: 600px;
  }

  .kanban-column {
    min-width: 280px;
    flex: 1;
    background: var(--bg-color);
    border-radius: 8px;
    padding: 12px;
  }

  .kanban-column-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: var(--card-bg);
    border-radius: 6px;
    margin-bottom: 12px;
  }

  .column-title {
    font-weight: 600;
    font-size: 14px;
  }

  .column-count {
    background: var(--bg-color);
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 12px;
    color: var(--text-secondary);
  }

  .kanban-cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .kanban-card {
    background: var(--card-bg);
    border-radius: 6px;
    padding: 12px;
    box-shadow: var(--shadow);
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .kanban-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .order-no {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .priority {
    font-size: 12px;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
  }

  .priority-critical {
    background: #fff2f0;
    color: #cf1322;
  }

  .priority-high {
    background: #fff7e6;
    color: #d4380d;
  }

  .priority-medium {
    background: #fffbe6;
    color: #d46b08;
  }

  .priority-low {
    background: #f6ffed;
    color: #389e0d;
  }

  .card-name {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .card-station {
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 8px;
  }

  .mini-tag {
    font-size: 10px;
    padding: 2px 6px;
    background: #e6f7ff;
    color: #096dd9;
    border-radius: 2px;
  }

  .card-actions {
    display: flex;
    gap: 8px;
  }

  .detail-section {
    margin-bottom: 24px;
  }

  .detail-section h4 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-color);
  }

  .detail-item {
    display: flex;
    margin-bottom: 8px;
  }

  .detail-label {
    width: 100px;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
