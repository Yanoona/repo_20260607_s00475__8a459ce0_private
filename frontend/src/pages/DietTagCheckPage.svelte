<script lang="ts">
  import { onMount } from 'svelte';
  import { mealOrdersApi, dietTagsApi } from '../services/api';
  import type { MealOrder, DietTag } from '../types/index';
  import { statusLabels } from '../types/index';

  let orders: MealOrder[] = [];
  let allDietTags: DietTag[] = [];
  let loading = true;
  let selectedOrder: MealOrder | null = null;
  let showDrawer = false;

  onMount(async () => {
    try {
      const [ordersData, tagsData] = await Promise.all([
        mealOrdersApi.getAll({ limit: 50 }),
        dietTagsApi.getAll({ limit: 100 })
      ]);
      orders = ordersData;
      allDietTags = tagsData;
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      loading = false;
    }
  });

  function openDrawer(order: MealOrder) {
    selectedOrder = order;
    showDrawer = true;
  }

  function closeDrawer() {
    showDrawer = false;
    selectedOrder = null;
  }

  function checkDietTagMatch(order: MealOrder): { hasTags: boolean; matched: boolean } {
    const hasTags = order.diet_tags && order.diet_tags.length > 0;
    return { hasTags: !!hasTags, matched: !!hasTags };
  }

  function getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'pending': return 'badge-warning';
      case 'checking': return 'badge-info';
      case 'exception': return 'badge-error';
      case 'archived': return 'badge-success';
      default: return 'badge-info';
    }
  }
</script>

<div class="container">
  <h2 class="page-title">核对忌口标签专区</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">待核对订单列表</h3>
        <span class="badge badge-warning">{orders.filter(o => o.status === 'pending' || o.status === 'checking').length} 待处理</span>
      </div>
      
      <table class="table">
        <thead>
          <tr>
            <th>订单编号</th>
            <th>名称</th>
            <th>护理站</th>
            <th>餐食类型</th>
            <th>忌口标签</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#each orders as order}
            <tr>
              <td>{order.order_no}</td>
              <td>{order.name}</td>
              <td>{order.station || '-'}</td>
              <td>{order.meal_type || '-'}</td>
              <td>
                {#if order.diet_tags && order.diet_tags.length > 0}
                  {#each order.diet_tags as tag}
                    <span class="tag tag-blue">{tag.name}</span>
                  {/each}
                {:else}
                  <span class="tag tag-red">无标签</span>
                {/if}
              </td>
              <td>
                <span class="badge {getStatusBadgeClass(order.status)}">
                  {statusLabels[order.status] || order.status}
                </span>
              </td>
              <td>
                <button class="btn btn-primary btn-sm" on:click={() => openDrawer(order)}>
                  核对
                </button>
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
      <h3>订单详情与历史</h3>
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
          <span class="detail-label">状态:</span>
          <span class="badge {getStatusBadgeClass(selectedOrder.status)}">
            {statusLabels[selectedOrder.status] || selectedOrder.status}
          </span>
        </div>
      </div>

      <div class="detail-section">
        <h4>忌口标签核对</h4>
        {#if selectedOrder.diet_tags && selectedOrder.diet_tags.length > 0}
          <div class="tag-list">
            {#each selectedOrder.diet_tags as tag}
              <div class="tag-item">
                <span class="tag tag-green">{tag.name}</span>
                <span class="tag-severity">严重级别: {tag.severity_level}</span>
              </div>
            {/each}
          </div>
          <div class="check-result success">
            ✓ 忌口标签已核对，共 {selectedOrder.diet_tags.length} 个标签
          </div>
        {:else}
          <div class="check-result error">
            ✗ 忌口标签遗漏，需要补充证据
          </div>
          <div class="form-group">
            <label class="form-label">选择忌口标签:</label>
            <select class="form-select">
              {#each allDietTags as tag}
                <option value={tag.id}>{tag.name} ({tag.category})</option>
              {/each}
            </select>
          </div>
          <button class="btn btn-primary">添加标签</button>
        {/if}
      </div>

      <div class="detail-section">
        <h4>操作历史</h4>
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-time">{selectedOrder.created_at}</div>
            <div class="timeline-content">订单创建</div>
          </div>
          <div class="timeline-item">
            <div class="timeline-time">{selectedOrder.updated_at}</div>
            <div class="timeline-content">状态更新为 {statusLabels[selectedOrder.status] || selectedOrder.status}</div>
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

  .tag-item {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }

  .tag-severity {
    margin-left: 12px;
    font-size: 12px;
    color: var(--text-secondary);
  }

  .check-result {
    padding: 12px;
    border-radius: 6px;
    margin-top: 12px;
  }

  .check-result.success {
    background: #f6ffed;
    color: var(--success-color);
    border: 1px solid #b7eb8f;
  }

  .check-result.error {
    background: #fff2f0;
    color: var(--error-color);
    border: 1px solid #ffccc7;
  }
</style>
