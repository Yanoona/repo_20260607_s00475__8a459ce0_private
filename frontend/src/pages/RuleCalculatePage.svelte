<script lang="ts">
  import { onMount } from 'svelte';
  import { calculateApi, ruleConfigsApi } from '../services/api';
  import type { PriorityResult, RuleConfig, CalculatePriorityInput } from '../types/index';

  let rules: RuleConfig[] = [];
  let loading = false;
  let result: PriorityResult | null = null;

  let input: CalculatePriorityInput = {
    diet_hit_rate: 85,
    delivery_on_time_rate: 90,
    receipt_diff_rate: 5,
    status_duration_hours: 12,
    exception_count: 0
  };

  onMount(async () => {
    try {
      rules = await ruleConfigsApi.getAll({ limit: 20 });
    } catch (error) {
      console.error('Failed to load rules:', error);
    }
  });

  async function calculate() {
    loading = true;
    try {
      result = await calculateApi.calculatePriority(input);
    } catch (error) {
      console.error('Failed to calculate:', error);
    } finally {
      loading = false;
    }
  }

  function getLevelClass(level: string): string {
    switch (level) {
      case 'critical': return 'level-critical';
      case 'high': return 'level-high';
      case 'medium': return 'level-medium';
      default: return 'level-low';
    }
  }

  function getLevelLabel(level: string): string {
    switch (level) {
      case 'critical': return '严重';
      case 'high': return '高风险';
      case 'medium': return '中风险';
      default: return '低风险';
    }
  }
</script>

<div class="container">
  <h2 class="page-title">规则计算</h2>

  <div class="grid grid-2">
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">优先级评分计算</h3>
      </div>
      
      <form on:submit|preventDefault={calculate}>
        <div class="form-group">
          <label class="form-label">忌口命中率 (%)</label>
          <input type="number" class="form-input" bind:value={input.diet_hit_rate} min="0" max="100" step="0.1">
        </div>
        <div class="form-group">
          <label class="form-label">配送准点率 (%)</label>
          <input type="number" class="form-input" bind:value={input.delivery_on_time_rate} min="0" max="100" step="0.1">
        </div>
        <div class="form-group">
          <label class="form-label">签收差异率 (%)</label>
          <input type="number" class="form-input" bind:value={input.receipt_diff_rate} min="0" max="100" step="0.1">
        </div>
        <div class="form-group">
          <label class="form-label">状态停留时长 (小时)</label>
          <input type="number" class="form-input" bind:value={input.status_duration_hours} min="0">
        </div>
        <div class="form-group">
          <label class="form-label">异常次数</label>
          <input type="number" class="form-input" bind:value={input.exception_count} min="0">
        </div>
        <button type="submit" class="btn btn-primary" disabled={loading}>
          {loading ? '计算中...' : '计算优先级'}
        </button>
      </form>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">计算结果</h3>
      </div>
      
      {#if result}
        <div class="result-section">
          <div class="score-display {getLevelClass(result.level)}">
            <div class="score-value">{result.score}</div>
            <div class="score-level">{getLevelLabel(result.level)}</div>
          </div>

          <div class="result-detail">
            <h4>命中规则</h4>
            {#if result.hit_rules.length > 0}
              <ul class="rule-list">
                {#each result.hit_rules as rule}
                  <li>{rule}</li>
                {/each}
              </ul>
            {:else}
              <p class="empty-text">无命中规则</p>
            {/if}
          </div>

          <div class="result-detail">
            <h4>扣分明细</h4>
            {#if result.deductions.length > 0}
              <ul class="deduction-list">
                {#each result.deductions as d}
                  <li>
                    <span class="deduction-reason">{d.reason}</span>
                    <span class="deduction-points">-{d.points}分</span>
                  </li>
                {/each}
              </ul>
            {:else}
              <p class="empty-text">无扣分项</p>
            {/if}
          </div>

          <div class="result-detail">
            <h4>建议动作</h4>
            <ul class="suggestion-list">
              {#each result.suggestions as s}
                <li>{s}</li>
              {/each}
            </ul>
          </div>
        </div>
      {:else}
        <div class="empty-result">
          请输入参数并点击计算按钮
        </div>
      {/if}
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3 class="card-title">规则配置列表</h3>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>规则编号</th>
          <th>名称</th>
          <th>描述</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        {#each rules as rule}
          <tr>
            <td>{rule.rule_no}</td>
            <td>{rule.name}</td>
            <td>{rule.description || '-'}</td>
            <td>
              <span class="badge" class:badge-success={rule.is_active} class:badge-error={!rule.is_active}>
                {rule.is_active ? '启用' : '禁用'}
              </span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  .page-title {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 24px;
  }

  .result-section {
    padding: 16px 0;
  }

  .score-display {
    text-align: center;
    padding: 24px;
    border-radius: 8px;
    margin-bottom: 20px;
  }

  .score-display.level-critical {
    background: linear-gradient(135deg, #fff2f0 0%, #ffccc7 100%);
  }

  .score-display.level-high {
    background: linear-gradient(135deg, #fff7e6 0%, #ffd591 100%);
  }

  .score-display.level-medium {
    background: linear-gradient(135deg, #fffbe6 0%, #ffe58f 100%);
  }

  .score-display.level-low {
    background: linear-gradient(135deg, #f6ffed 0%, #b7eb8f 100%);
  }

  .score-value {
    font-size: 48px;
    font-weight: 700;
  }

  .score-display.level-critical .score-value {
    color: #cf1322;
  }

  .score-display.level-high .score-value {
    color: #d4380d;
  }

  .score-display.level-medium .score-value {
    color: #d46b08;
  }

  .score-display.level-low .score-value {
    color: #389e0d;
  }

  .score-level {
    font-size: 16px;
    margin-top: 8px;
    font-weight: 500;
  }

  .result-detail {
    margin-bottom: 20px;
  }

  .result-detail h4 {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--text-secondary);
  }

  .rule-list, .deduction-list, .suggestion-list {
    list-style: none;
    padding: 0;
  }

  .rule-list li, .suggestion-list li {
    padding: 8px 12px;
    background: var(--bg-color);
    border-radius: 4px;
    margin-bottom: 4px;
    font-size: 13px;
  }

  .deduction-list li {
    display: flex;
    justify-content: space-between;
    padding: 8px 12px;
    background: #fff2f0;
    border-radius: 4px;
    margin-bottom: 4px;
    font-size: 13px;
  }

  .deduction-points {
    color: var(--error-color);
    font-weight: 500;
  }

  .empty-text {
    color: var(--text-secondary);
    font-size: 13px;
  }

  .empty-result {
    text-align: center;
    padding: 40px;
    color: var(--text-secondary);
  }
</style>
