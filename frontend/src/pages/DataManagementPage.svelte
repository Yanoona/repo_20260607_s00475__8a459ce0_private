<script lang="ts">
  import { onMount } from 'svelte';
  import { kitchenBatchsApi, exceptionFeedbacksApi, ruleConfigsApi } from '../services/api';
  import type { KitchenBatch, ExceptionFeedback, RuleConfig } from '../types/index';

  let loading = true;
  let batches: KitchenBatch[] = [];
  let feedbacks: ExceptionFeedback[] = [];
  let rules: RuleConfig[] = [];

  onMount(async () => {
    try {
      const [batchesData, feedbacksData, rulesData] = await Promise.all([
        kitchenBatchsApi.getAll({ limit: 20 }),
        exceptionFeedbacksApi.getAll({ limit: 20 }),
        ruleConfigsApi.getAll({ limit: 20 })
      ]);
      batches = batchesData;
      feedbacks = feedbacksData;
      rules = rulesData;
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      loading = false;
    }
  });
</script>

<div class="container">
  <h2 class="page-title">数据管理</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">厨房批次</h3>
        </div>
        
        <table class="table">
          <thead>
            <tr>
              <th>批次编号</th>
              <th>厨房</th>
              <th>餐食数量</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {#each batches as batch}
              <tr>
                <td>{batch.batch_no}</td>
                <td>{batch.kitchen_name || '-'}</td>
                <td>{batch.meal_count}</td>
                <td>
                  <span class="badge badge-info">{batch.status}</span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">异常反馈</h3>
        </div>
        
        <table class="table">
          <thead>
            <tr>
              <th>编号</th>
              <th>类型</th>
              <th>描述</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {#each feedbacks as feedback}
              <tr>
                <td>{feedback.feedback_no}</td>
                <td>{feedback.exception_type || '-'}</td>
                <td>{(feedback.description || '-').substring(0, 30)}...</td>
                <td>
                  <span class="badge" class:badge-error={feedback.status === 'open'} class:badge-success={feedback.status === 'closed'}>
                    {feedback.status === 'open' ? '待处理' : '已关闭'}
                  </span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">规则配置</h3>
      </div>
      
      <table class="table">
        <thead>
          <tr>
            <th>规则编号</th>
            <th>名称</th>
            <th>描述</th>
            <th>异常标签</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          {#each rules as rule}
            <tr>
              <td>{rule.rule_no}</td>
              <td>{rule.name}</td>
              <td>{(rule.description || '-').substring(0, 50)}...</td>
              <td>
                {#each rule.exception_tags as tag}
                  <span class="tag tag-orange">{tag}</span>
                {/each}
              </td>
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
</style>
