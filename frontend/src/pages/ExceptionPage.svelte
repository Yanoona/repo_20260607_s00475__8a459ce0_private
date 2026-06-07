<script lang="ts">
  import { onMount } from 'svelte';
  import { mealOrdersApi, stationReceiptsApi, substituteMealsApi } from '../services/api';
  import type { MealOrder, StationReceipt, SubstituteMeal } from '../types/index';
  import { statusLabels } from '../types/index';

  let loading = true;
  let exceptionOrders: MealOrder[] = [];
  let receipts: StationReceipt[] = [];
  let substitutes: SubstituteMeal[] = [];

  onMount(async () => {
    try {
      const [orders, receiptsData, substitutesData] = await Promise.all([
        mealOrdersApi.getAll({ status: 'exception', limit: 20 }),
        stationReceiptsApi.getAll({ limit: 20 }),
        substituteMealsApi.getAll({ limit: 20 })
      ]);
      exceptionOrders = orders;
      receipts = receiptsData;
      substitutes = substitutesData;
    } catch (error) {
      console.error('Failed to load exception data:', error);
    } finally {
      loading = false;
    }
  });

  async function handleException(order: MealOrder) {
    try {
      await mealOrdersApi.transition(order.id, 'checking', '操作员');
      exceptionOrders = exceptionOrders.filter(o => o.id !== order.id);
    } catch (error) {
      console.error('Failed to handle exception:', error);
    }
  }
</script>

<div class="container">
  <h2 class="page-title">异常处理中心</h2>
  
  {#if loading}
    <div class="loading">加载中...</div>
  {:else}
    <div class="grid grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">异常订单</h3>
          <span class="badge badge-error">{exceptionOrders.length}</span>
        </div>
        
        {#if exceptionOrders.length > 0}
          <div class="exception-list">
            {#each exceptionOrders as order}
              <div class="exception-item">
                <div class="exception-info">
                  <div class="exception-no">{order.order_no}</div>
                  <div class="exception-name">{order.name}</div>
                  <div class="exception-station">{order.station || '-'}</div>
                </div>
                <button class="btn btn-warning btn-sm" on:click={() => handleException(order)}>
                  重新处理
                </button>
              </div>
            {/each}
          </div>
        {:else}
          <div class="empty-text">暂无异常订单</div>
        {/if}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">签收记录</h3>
        </div>
        
        <table class="table">
          <thead>
            <tr>
              <th>编号</th>
              <th>触发原因</th>
              <th>状态</th>
              <th>处理人</th>
            </tr>
          </thead>
          <tbody>
            {#each receipts.slice(0, 10) as receipt}
              <tr>
                <td>{receipt.receipt_no}</td>
                <td>{receipt.trigger_reason || '-'}</td>
                <td>
                  <span class="badge badge-info">{statusLabels[receipt.status] || receipt.status}</span>
                </td>
                <td>{receipt.handler || '-'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">替换餐记录</h3>
      </div>
      
      <table class="table">
        <thead>
          <tr>
            <th>编号</th>
            <th>原餐食</th>
            <th>替换餐</th>
            <th>异常标签</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          {#each substitutes.slice(0, 10) as sub}
            <tr>
              <td>{sub.substitute_no}</td>
              <td>{sub.original_meal || '-'}</td>
              <td>{sub.substitute_meal || '-'}</td>
              <td>
                {#each sub.exception_tags as tag}
                  <span class="tag tag-red">{tag}</span>
                {/each}
                {#if sub.exception_tags.length === 0}
                  -
                {/if}
              </td>
              <td>
                <span class="badge badge-info">{statusLabels[sub.status] || sub.status}</span>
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

  .exception-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .exception-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    background: #fff2f0;
    border-radius: 6px;
    border: 1px solid #ffccc7;
  }

  .exception-info {
    flex: 1;
  }

  .exception-no {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .exception-name {
    font-weight: 500;
    margin: 4px 0;
  }

  .exception-station {
    font-size: 12px;
    color: var(--text-secondary);
  }

  .empty-text {
    text-align: center;
    padding: 20px;
    color: var(--text-secondary);
  }
</style>
