<script lang="ts">
  import { onMount } from 'svelte';
  import { mealOrdersApi, dietTagsApi, mealRoutesApi } from '../services/api';
  import type { MealOrder, DietTag, MealRoute } from '../types/index';

  let activeTab = 'order';
  let loading = false;
  let message = '';
  let messageType = 'success';

  let orderForm = {
    name: '',
    responsible_person: '',
    station: '',
    meal_type: '',
    diet_tag_ids: [] as number[]
  };

  let tagForm = {
    name: '',
    description: '',
    responsible_person: '',
    category: '',
    severity_level: 1
  };

  let routeForm = {
    source: '',
    deadline: '',
    confirmer: '',
    risk_level: 'low',
    stations: [] as string[]
  };

  let allDietTags: DietTag[] = [];
  let newStation = '';

  onMount(async () => {
    try {
      allDietTags = await dietTagsApi.getAll({ limit: 100 });
    } catch (error) {
      console.error('Failed to load diet tags:', error);
    }
  });

  async function createOrder() {
    loading = true;
    try {
      await mealOrdersApi.create({
        name: orderForm.name,
        responsible_person: orderForm.responsible_person || undefined,
        station: orderForm.station || undefined,
        meal_type: orderForm.meal_type || undefined,
        diet_tag_ids: orderForm.diet_tag_ids.length > 0 ? orderForm.diet_tag_ids : undefined
      });
      message = '餐食订单创建成功';
      messageType = 'success';
      orderForm = { name: '', responsible_person: '', station: '', meal_type: '', diet_tag_ids: [] };
    } catch (error) {
      message = (error as Error).message;
      messageType = 'error';
    } finally {
      loading = false;
    }
  }

  async function createTag() {
    loading = true;
    try {
      await dietTagsApi.create({
        name: tagForm.name,
        description: tagForm.description || undefined,
        responsible_person: tagForm.responsible_person || undefined,
        category: tagForm.category || undefined,
        severity_level: tagForm.severity_level
      });
      message = '忌口标签创建成功';
      messageType = 'success';
      tagForm = { name: '', description: '', responsible_person: '', category: '', severity_level: 1 };
      allDietTags = await dietTagsApi.getAll({ limit: 100 });
    } catch (error) {
      message = (error as Error).message;
      messageType = 'error';
    } finally {
      loading = false;
    }
  }

  async function createRoute() {
    loading = true;
    try {
      await mealRoutesApi.create({
        source: routeForm.source || undefined,
        deadline: routeForm.deadline || undefined,
        confirmer: routeForm.confirmer || undefined,
        risk_level: routeForm.risk_level as 'low' | 'medium' | 'high' | 'critical',
        stations: routeForm.stations
      });
      message = '配送路线创建成功';
      messageType = 'success';
      routeForm = { source: '', deadline: '', confirmer: '', risk_level: 'low', stations: [] };
    } catch (error) {
      message = (error as Error).message;
      messageType = 'error';
    } finally {
      loading = false;
    }
  }

  function addStation() {
    if (newStation && !routeForm.stations.includes(newStation)) {
      routeForm.stations = [...routeForm.stations, newStation];
      newStation = '';
    }
  }

  function removeStation(index: number) {
    routeForm.stations = routeForm.stations.filter((_, i) => i !== index);
  }

  function toggleDietTag(tagId: number) {
    if (orderForm.diet_tag_ids.includes(tagId)) {
      orderForm.diet_tag_ids = orderForm.diet_tag_ids.filter(id => id !== tagId);
    } else {
      orderForm.diet_tag_ids = [...orderForm.diet_tag_ids, tagId];
    }
  }
</script>

<div class="container">
  <h2 class="page-title">核心对象创建</h2>

  {#if message}
    <div class="alert alert-{messageType}">
      {message}
    </div>
  {/if}

  <div class="tabs">
    <button class="tab" class:active={activeTab === 'order'} on:click={() => activeTab = 'order'}>
      创建餐食订单
    </button>
    <button class="tab" class:active={activeTab === 'tag'} on:click={() => activeTab = 'tag'}>
      创建忌口标签
    </button>
    <button class="tab" class:active={activeTab === 'route'} on:click={() => activeTab = 'route'}>
      创建配送路线
    </button>
  </div>

  <div class="card">
    {#if activeTab === 'order'}
      <form on:submit|preventDefault={createOrder}>
        <div class="form-group">
          <label class="form-label">订单名称 *</label>
          <input type="text" class="form-input" bind:value={orderForm.name} required>
        </div>
        <div class="form-group">
          <label class="form-label">负责人</label>
          <input type="text" class="form-input" bind:value={orderForm.responsible_person}>
        </div>
        <div class="form-group">
          <label class="form-label">护理站</label>
          <input type="text" class="form-input" bind:value={orderForm.station}>
        </div>
        <div class="form-group">
          <label class="form-label">餐食类型</label>
          <select class="form-select" bind:value={orderForm.meal_type}>
            <option value="">请选择</option>
            <option value="早餐">早餐</option>
            <option value="午餐">午餐</option>
            <option value="晚餐">晚餐</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">忌口标签</label>
          <div class="tag-selector">
            {#each allDietTags as tag}
              <button
                type="button"
                class="tag-btn"
                class:selected={orderForm.diet_tag_ids.includes(tag.id)}
                on:click={() => toggleDietTag(tag.id)}
              >
                {tag.name}
              </button>
            {/each}
          </div>
        </div>
        <button type="submit" class="btn btn-primary" disabled={loading}>
          {loading ? '创建中...' : '创建订单'}
        </button>
      </form>
    {:else if activeTab === 'tag'}
      <form on:submit|preventDefault={createTag}>
        <div class="form-group">
          <label class="form-label">标签名称 *</label>
          <input type="text" class="form-input" bind:value={tagForm.name} required>
        </div>
        <div class="form-group">
          <label class="form-label">描述</label>
          <textarea class="form-input" bind:value={tagForm.description} rows="3"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">负责人</label>
          <input type="text" class="form-input" bind:value={tagForm.responsible_person}>
        </div>
        <div class="form-group">
          <label class="form-label">类别</label>
          <select class="form-select" bind:value={tagForm.category}>
            <option value="">请选择</option>
            <option value="疾病相关">疾病相关</option>
            <option value="饮食形态">饮食形态</option>
            <option value="营养强化">营养强化</option>
            <option value="饮食偏好">饮食偏好</option>
            <option value="过敏原">过敏原</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">严重级别 (1-5)</label>
          <input type="number" class="form-input" bind:value={tagForm.severity_level} min="1" max="5">
        </div>
        <button type="submit" class="btn btn-primary" disabled={loading}>
          {loading ? '创建中...' : '创建标签'}
        </button>
      </form>
    {:else if activeTab === 'route'}
      <form on:submit|preventDefault={createRoute}>
        <div class="form-group">
          <label class="form-label">来源</label>
          <input type="text" class="form-input" bind:value={routeForm.source}>
        </div>
        <div class="form-group">
          <label class="form-label">截止时间</label>
          <input type="datetime-local" class="form-input" bind:value={routeForm.deadline}>
        </div>
        <div class="form-group">
          <label class="form-label">确认人</label>
          <input type="text" class="form-input" bind:value={routeForm.confirmer}>
        </div>
        <div class="form-group">
          <label class="form-label">风险等级</label>
          <select class="form-select" bind:value={routeForm.risk_level}>
            <option value="low">低风险</option>
            <option value="medium">中风险</option>
            <option value="high">高风险</option>
            <option value="critical">严重</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">配送站点</label>
          <div class="station-input">
            <input type="text" class="form-input" bind:value={newStation} placeholder="输入站点名称">
            <button type="button" class="btn btn-secondary" on:click={addStation}>添加</button>
          </div>
          <div class="station-list">
            {#each routeForm.stations as station, i}
              <div class="station-tag">
                {i + 1}. {station}
                <button type="button" class="remove-btn" on:click={() => removeStation(i)}>×</button>
              </div>
            {/each}
          </div>
        </div>
        <button type="submit" class="btn btn-primary" disabled={loading}>
          {loading ? '创建中...' : '创建路线'}
        </button>
      </form>
    {/if}
  </div>
</div>

<style>
  .page-title {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 24px;
  }

  .alert {
    padding: 12px 16px;
    border-radius: 6px;
    margin-bottom: 16px;
  }

  .alert-success {
    background: #f6ffed;
    color: var(--success-color);
    border: 1px solid #b7eb8f;
  }

  .alert-error {
    background: #fff2f0;
    color: var(--error-color);
    border: 1px solid #ffccc7;
  }

  .tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  .tab {
    padding: 10px 20px;
    border: none;
    background: var(--card-bg);
    border-radius: 6px 6px 0 0;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.3s;
  }

  .tab:hover {
    background: #f0f0f0;
  }

  .tab.active {
    background: var(--card-bg);
    border-bottom: 2px solid var(--primary-color);
    color: var(--primary-color);
    font-weight: 500;
  }

  .tag-selector {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .tag-btn {
    padding: 6px 12px;
    border: 1px solid var(--border-color);
    background: var(--card-bg);
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s;
  }

  .tag-btn:hover {
    border-color: var(--primary-color);
  }

  .tag-btn.selected {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
  }

  .station-input {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }

  .station-input .form-input {
    flex: 1;
  }

  .station-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .station-tag {
    display: flex;
    align-items: center;
    padding: 4px 12px;
    background: #e6f7ff;
    border-radius: 4px;
    font-size: 13px;
  }

  .remove-btn {
    margin-left: 8px;
    border: none;
    background: none;
    cursor: pointer;
    color: var(--error-color);
    font-size: 16px;
  }
</style>
