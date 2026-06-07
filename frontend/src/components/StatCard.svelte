<script lang="ts">
  export let title: string = '';
  export let value: number | string;
  export let label: string;
  export let type: 'primary' | 'success' | 'warning' | 'danger' = 'primary';
  export let suffix: string = '';
</script>

<div class="stat-card stat-card-{type}">
  {#if title}
    <div class="stat-card-title">{title}</div>
  {/if}
  <div class="stat-card-value">
    {value}{suffix}
  </div>
  <div class="stat-card-label">{label}</div>
</div>

<style>
  .stat-card {
    background: var(--card-bg);
    border-radius: 8px;
    padding: 20px;
    box-shadow: var(--shadow);
    text-align: center;
  }

  .stat-card-title {
    font-size: 14px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }

  .stat-card-value {
    font-size: 32px;
    font-weight: 700;
  }

  .stat-card-primary .stat-card-value {
    color: var(--primary-color);
  }

  .stat-card-success .stat-card-value {
    color: var(--success-color);
  }

  .stat-card-warning .stat-card-value {
    color: var(--warning-color);
  }

  .stat-card-danger .stat-card-value {
    color: var(--error-color);
  }

  .stat-card-label {
    color: var(--text-secondary);
    font-size: 14px;
    margin-top: 4px;
  }
</style>
