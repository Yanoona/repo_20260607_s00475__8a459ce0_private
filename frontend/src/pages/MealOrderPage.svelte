<script lang="ts">
  import { onMount } from 'svelte';
  import { mealOrdersApi } from '../services/api';
  import type { MealOrder } from '../types/index';
  import { statusLabels } from '../types/index';

  let orders: MealOrder[] = [];
  let loading = true;
  let selectedOrder: MealOrder | null = null;
  let showDrawer = false;
  let filterStatus = '';

  onMount(async () => {
    try {
      orders = await mealOrdersApi.getAll({ limit: 100 });
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      loading = false;
    }
  });

  async function filterByStatus() {
    loading = true;
    try {
      if (filterStatus) {
        orders = await mealOrdersApi.getAll({ status: filterStatus, limit: 100 });
      } else {
        orders = await mealOrdersApi.getAll({ limit: 100 });
      }
    } catch (error) {
      console.error('Failed to filter orders:', error);
    } finally {
      loading = false;
    }
  }

  function openDrawer(order: MealOrder) {
    selectedOrder = order;
    showDrawer = true;
  }

  function closeDrawer() {
    showDrawer = false;
    selectedOrder = null;
  }

  async function transitionOrder(order: MealOrder, newStatus: string) {
    try {
      await mealOrdersApi.transition(order.id, newStatus, '操作员');
      orders = await mealOrdersApi.getAll({ limit: 100 });
    } catch (error) {
      console.error('Failed to transition order:', error);
      alert((error as Error).message);
    }
  }

  function getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'badge-warning';
      case 'checking': return 'badge-info';
      case 'routing': return 'badge-info';
      case 'delivering': return 'badge-info';
      case 'received': return 'badge-success';
      case 'exception': return 'badge-error';
      case 'archived': return 'badge-success';
      default: return 'badge-info';
    }
  }

  const filteredOrders = orders;
</script>

<div class="container">
  <h2 class="page-title">餐食订单详情</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">订单列表</h3>
        <div class="filter-group">
          <select class="form-select" bind:value={filterStatus} on:change={filterByStatus}>
            <option value="">全部状态</option>
            <option value="pending">待核对</option>
            <option value="checking">核对中</option>
            <option value="routing">路线安排</option>
            <option value="delivering">配送中</option>
            <option value="received">已签收</option>
            <option value="exception">异常</option>
            <option value="archived">已归档</option>
          </select>
        </div>
      </div>
      
      <table class="table">
        <thead>
          <tr>
            <th>订单编号</th>
            <th>名称</th>
            <th>负责人</th>
            <th>护理站</th>
            <th>餐食类型</th>
            <th>优先级分</th>
            <th>状态</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#each filteredOrders as order}
            <tr>
              <td>{order.order_no}</td>
              <td>{order.name}</td>
              <td>{order.responsible_person || '-'}</td>
              <td>{order.station || '-'}</td>
              <td>{order.meal_type || '-'}</td>
              <td>
                <span class="priority-score" class:risk-critical={order.priority_score < 60} class:risk-high={order.priority_score >= 60 && order.priority_score < 75}>
                  {order.priority_score.toFixed(1)}
                </span>
              </td>
              <td>
                <span class="badge {getStatusClass(order.status)}">
                  {statusLabels[order.status] || order.status}
                </span>
              </td>
              <td>{new Date(order.created_at).toLocaleString('zh-CN')}</td>
              <td>
                <button class="btn btn-secondary btn-sm" on:click={() => openDrawer(order)}>详情</button>
                {#if order.status === 'pending'}
                  <button class="btn btn-primary btn-sm" on:click={() => transitionOrder(order, 'checking')}>开始核对</button>
                {/if}
                {#if order.status === 'exception'}
                  <button class="btn btn-warning btn-sm" on:click={() => transitionOrder(order, 'checking')}>重新处理</button>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

{#if showDrawer && selectedOrder}
  <div class="drawer-overlay" on:click={closeDrawer}></div>
  <div class="drawer open">
    <div class="drawer-header">
      <h3>订单详情</h3>
      <button class="btn btn-secondary btn-sm" on:click={closeDrawer}>关闭</button>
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
          <span class="detail-label">餐食类型:</span>
          <span>{selectedOrder.meal_type || '-'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">优先级分:</span>
          <span class="priority-score" class:risk-critical={selectedOrder.priority_score < 60}>
            {selectedOrder.priority_score.toFixed(1)}
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-label">状态:</span>
          <span class="badge {getStatusClass(selectedOrder.status)}">
            {statusLabels[selectedOrder.status] || selectedOrder.status}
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

      <div class="detail-section">
        <h4>时间线</h4>
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-time">{selectedOrder.created_at}</div>
            <div class="timeline-content">订单创建</div>
          </div>
          <div class="timeline-item">
            <div class="timeline-time">{selectedOrder.updated_at}</div>
            <div class="timeline-content">最后更新</div>
          </div>
        </div>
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

  .filter-group {
    display: flex;
    gap: 12px;
  }

  .form-select {
    min-width: 150px;
  }

  .priority-score {
    font-weight: 600;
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
