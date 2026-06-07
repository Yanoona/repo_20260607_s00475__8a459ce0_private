<script lang="ts">
  import { onMount } from 'svelte';
  import { statisticsApi } from '../services/api';
  import type { DietHitRateStatistics } from '../types/index';

  let stats: DietHitRateStatistics | null = null;
  let loading = true;

  onMount(async () => {
    try {
      stats = await statisticsApi.getDietHitRate();
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      loading = false;
    }
  });

  function getHitRateClass(rate: number): string {
    if (rate >= 90) return 'rate-high';
    if (rate >= 70) return 'rate-medium';
    return 'rate-low';
  }
</script>

<div class="container">
  <h2 class="page-title">忌口命中率分析</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else if stats}
    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">整体命中率</h3>
        </div>
        <div class="overall-rate">
          <div class="rate-circle {getHitRateClass(stats.overall_hit_rate)}">
            <span class="rate-value">{stats.overall_hit_rate.toFixed(1)}%</span>
          </div>
          <div class="rate-desc">忌口标签匹配率</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">按护理站统计</h3>
        </div>
        <div class="station-stats">
          {#each stats.by_station as station}
            <div class="station-stat-item">
              <div class="station-name">{station.station}</div>
              <div class="station-bar">
                <div class="progress-bar">
                  <div class="progress-bar-fill" style="width: {station.hit_rate}%"></div>
                </div>
                <span class="station-rate {getHitRateClass(station.hit_rate)}">{station.hit_rate.toFixed(1)}%</span>
              </div>
              <div class="station-detail">
                命中: {station.hit} / 总数: {station.total}
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">按忌口类别统计</h3>
      </div>
      <div class="category-matrix">
        <div class="matrix-grid">
          <div class="matrix-cell matrix-header">类别</div>
          <div class="matrix-cell matrix-header">命中率</div>
          <div class="matrix-cell matrix-header">命中数</div>
          <div class="matrix-cell matrix-header">总数</div>
          
          {#each stats.by_category as cat}
            <div class="matrix-cell">{cat.category}</div>
            <div class="matrix-cell">
              <span class="matrix-value {getHitRateClass(cat.hit_rate)}">{cat.hit_rate.toFixed(1)}%</span>
            </div>
            <div class="matrix-cell">{cat.hit}</div>
            <div class="matrix-cell">{cat.total}</div>
          {/each}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">趋势分析（近7天）</h3>
      </div>
      <div class="trend-chart">
        {#each stats.trend as day, i}
          <div class="trend-bar">
            <div class="trend-date">{day.date}</div>
            <div class="trend-value {getHitRateClass(day.hit_rate)}">
              <div class="trend-fill" style="height: {day.hit_rate}%"></div>
              <span class="trend-label">{day.hit_rate.toFixed(0)}%</span>
            </div>
          </div>
        {/each}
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

  .overall-rate {
    text-align: center;
    padding: 20px;
  }

  .rate-circle {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    border: 8px solid;
  }

  .rate-circle.rate-high {
    border-color: var(--success-color);
    background: #f6ffed;
  }

  .rate-circle.rate-medium {
    border-color: var(--warning-color);
    background: #fffbe6;
  }

  .rate-circle.rate-low {
    border-color: var(--error-color);
    background: #fff2f0;
  }

  .rate-value {
    font-size: 28px;
    font-weight: 700;
  }

  .rate-desc {
    color: var(--text-secondary);
    font-size: 14px;
  }

  .station-stats {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .station-stat-item {
    padding: 12px;
    background: var(--bg-color);
    border-radius: 6px;
  }

  .station-name {
    font-weight: 500;
    margin-bottom: 8px;
  }

  .station-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 4px;
  }

  .station-bar .progress-bar {
    flex: 1;
  }

  .station-rate {
    font-weight: 600;
    min-width: 50px;
    text-align: right;
  }

  .station-detail {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .rate-high {
    color: var(--success-color);
  }

  .rate-medium {
    color: var(--warning-color);
  }

  .rate-low {
    color: var(--error-color);
  }

  .trend-chart {
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
    height: 200px;
    padding: 20px;
    background: var(--bg-color);
    border-radius: 8px;
  }

  .trend-bar {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 60px;
  }

  .trend-date {
    font-size: 10px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }

  .trend-value {
    width: 40px;
    height: 150px;
    background: #e8e8e8;
    border-radius: 4px;
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .trend-fill {
    width: 100%;
    background: var(--primary-color);
    border-radius: 4px;
    transition: height 0.3s;
  }

  .trend-label {
    position: absolute;
    bottom: -24px;
    font-size: 12px;
    font-weight: 500;
  }
</style>
