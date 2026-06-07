<script lang="ts">
  import { onMount } from 'svelte';
  import { statisticsApi } from '../services/api';
  import type { OverviewStatistics } from '../types/index';
  import { statusLabels, riskLevelLabels } from '../types/index';

  let stats: OverviewStatistics | null = null;
  let loading = true;

  onMount(async () => {
    try {
      stats = await statisticsApi.getOverview();
    } catch (error) {
      console.error('Failed to load overview:', error);
    } finally {
      loading = false;
    }
  });
</script>

<div class="container">
  <h2 class="page-title">业务总览</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else if stats}
    <div class="grid grid-4">
      <div class="stat-card">
        <div class="stat-value">{stats.total_orders}</div>
        <div class="stat-label">餐食订单总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{stats.total_diet_tags}</div>
        <div class="stat-label">忌口标签总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{stats.total_routes}</div>
        <div class="stat-label">配送路线总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value risk-critical">{stats.recent_exceptions}</div>
        <div class="stat-label">异常订单数</div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">订单状态分布</h3>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>状态</th>
              <th>数量</th>
              <th>占比</th>
            </tr>
          </thead>
          <tbody>
            {#each stats.orders_by_status as item}
              <tr>
                <td>
                  <span class="badge badge-info">{statusLabels[item.status] || item.status}</span>
                </td>
                <td>{item.count}</td>
                <td>{((item.count / stats.total_orders) * 100).toFixed(1)}%</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">路线风险分布</h3>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>风险等级</th>
              <th>数量</th>
              <th>占比</th>
            </tr>
          </thead>
          <tbody>
            {#each stats.routes_by_risk as item}
              <tr>
                <td>
                  <span class="badge" class:badge-success={item.risk_level === 'low'} class:badge-warning={item.risk_level === 'medium'} class:badge-error={item.risk_level === 'high' || item.risk_level === 'critical'}>
                    {riskLevelLabels[item.risk_level] || item.risk_level}
                  </span>
                </td>
                <td>{item.count}</td>
                <td>{((item.count / stats.total_routes) * 100).toFixed(1)}%</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">快速统计</h3>
      </div>
      <div class="grid grid-3">
        <div class="quick-stat">
          <div class="quick-stat-label">签收记录</div>
          <div class="quick-stat-value">{stats.total_receipts}</div>
        </div>
        <div class="quick-stat">
          <div class="quick-stat-label">替换餐</div>
          <div class="quick-stat-value">{stats.total_substitutes}</div>
        </div>
        <div class="quick-stat">
          <div class="quick-stat-label">异常处理中</div>
          <div class="quick-stat-value risk-high">{stats.recent_exceptions}</div>
        </div>
      </div>
    </div>
  {/if}
</div>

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

  .quick-stat {
    text-align: center;
    padding: 20px;
    background: var(--bg-color);
    border-radius: 8px;
  }

  .quick-stat-label {
    color: var(--text-secondary);
    font-size: 14px;
    margin-bottom: 8px;
  }

  .quick-stat-value {
    font-size: 28px;
    font-weight: 700;
    color: var(--primary-color);
  }
</style>
