<script lang="ts">
  import { onMount } from 'svelte';
  import { mealRoutesApi } from '../services/api';
  import type { MealRoute } from '../types/index';
  import { statusLabels, riskLevelLabels } from '../types/index';

  let routes: MealRoute[] = [];
  let loading = true;
  let selectedRoute: MealRoute | null = null;
  let showDrawer = false;

  onMount(async () => {
    try {
      routes = await mealRoutesApi.getAll({ limit: 50 });
    } catch (error) {
      console.error('Failed to load routes:', error);
    } finally {
      loading = false;
    }
  });

  function openDrawer(route: MealRoute) {
    selectedRoute = route;
    showDrawer = true;
  }

  function closeDrawer() {
    showDrawer = false;
    selectedRoute = null;
  }

  function getRiskClass(level: string): string {
    switch (level) {
      case 'critical': return 'risk-critical';
      case 'high': return 'risk-high';
      case 'medium': return 'risk-medium';
      default: return 'risk-low';
    }
  }

  function getStatusClass(status: string): string {
    switch (status) {
      case 'draft': return 'badge-warning';
      case 'confirmed': return 'badge-info';
      case 'in_progress': return 'badge-info';
      case 'completed': return 'badge-success';
      default: return 'badge-info';
    }
  }

  async function confirmRoute(route: MealRoute) {
    try {
      await mealRoutesApi.confirm(route.id, '调度员');
      routes = await mealRoutesApi.getAll({ limit: 50 });
    } catch (error) {
      console.error('Failed to confirm route:', error);
    }
  }
</script>

<div class="container">
  <h2 class="page-title">安排配送路线复核</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">配送路线列表</h3>
        <button class="btn btn-primary">新建路线</button>
      </div>
      
      <table class="table">
        <thead>
          <tr>
            <th>路线编号</th>
            <th>版本</th>
            <th>来源</th>
            <th>截止时间</th>
            <th>护理站</th>
            <th>风险等级</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#each routes as route}
            <tr>
              <td>{route.route_no}</td>
              <td>v{route.version}</td>
              <td>{route.source || '-'}</td>
              <td>{route.deadline ? new Date(route.deadline).toLocaleString('zh-CN') : '-'}</td>
              <td>
                {#each route.stations as station, i}
                  {#if i > 0}, {/if}{station}
                {/each}
              </td>
              <td>
                <span class="risk-badge {getRiskClass(route.risk_level)}">
                  {riskLevelLabels[route.risk_level] || route.risk_level}
                </span>
              </td>
              <td>
                <span class="badge {getStatusClass(route.status)}">
                  {statusLabels[route.status] || route.status}
                </span>
              </td>
              <td>
                {#if route.status === 'draft'}
                  <button class="btn btn-success btn-sm" on:click={() => confirmRoute(route)}>确认</button>
                {/if}
                <button class="btn btn-secondary btn-sm" on:click={() => openDrawer(route)}>详情</button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

{#if showDrawer && selectedRoute}
  <div class="drawer-overlay" on:click={closeDrawer}></div>
  <div class="drawer open">
    <div class="drawer-header">
      <h3>路线详情与历史</h3>
      <button class="btn btn-secondary btn-sm" on:click={closeDrawer}>关闭</button>
    </div>
    <div class="drawer-body">
      <div class="detail-section">
        <h4>基本信息</h4>
        <div class="detail-item">
          <span class="detail-label">路线编号:</span>
          <span>{selectedRoute.route_no}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">版本:</span>
          <span>v{selectedRoute.version}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">来源:</span>
          <span>{selectedRoute.source || '-'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">确认人:</span>
          <span>{selectedRoute.confirmer || '-'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">风险等级:</span>
          <span class="risk-badge {getRiskClass(selectedRoute.risk_level)}">
            {riskLevelLabels[selectedRoute.risk_level] || selectedRoute.risk_level}
          </span>
        </div>
      </div>

      <div class="detail-section">
        <h4>配送站点</h4>
        <div class="station-list">
          {#each selectedRoute.stations as station, i}
            <div class="station-item">
              <span class="station-index">{i + 1}</span>
              <span class="station-name">{station}</span>
            </div>
          {/each}
        </div>
      </div>

      <div class="detail-section">
        <h4>版本历史</h4>
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-time">{selectedRoute.created_at}</div>
            <div class="timeline-content">创建版本 v{selectedRoute.version}</div>
          </div>
          {#if selectedRoute.snapshot}
            <div class="timeline-item">
              <div class="timeline-time">{selectedRoute.updated_at}</div>
              <div class="timeline-content">快照已保存</div>
            </div>
          {/if}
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

  .risk-badge {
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

  .station-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .station-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background: var(--bg-color);
    border-radius: 6px;
  }

  .station-index {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--primary-color);
    color: white;
    border-radius: 50%;
    font-size: 12px;
    margin-right: 12px;
  }

  .station-name {
    font-size: 14px;
  }
</style>
