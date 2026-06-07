<script lang="ts">
  export let percent: number;
  export let label: string;
  export let showLabel: boolean = true;
  export let size: 'small' | 'medium' | 'large' = 'medium';

  $: width = Math.min(100, Math.max(0, percent));
  $: height = size === 'small' ? 6 : size === 'medium' ? 10 : 16;
</script>

<div class="progress-wrapper">
  {#if showLabel}
    <div class="progress-label">
      <span>{label}</span>
      <span>{percent.toFixed(1)}%</span>
    </div>
  {/if}
  <div class="progress-bar" style="height: {height}px;">
    <div 
      class="progress-fill" 
      style="width: {width}%;"
      class:fill-low={percent >= 80}
      class:fill-medium={percent >= 50 && percent < 80}
      class:fill-high={percent < 50}
    ></div>
  </div>
</div>

<style>
  .progress-wrapper {
    width: 100%;
  }

  .progress-label {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }

  .progress-bar {
    width: 100%;
    background-color: #e8e8e8;
    border-radius: 4px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.3s;
  }

  .fill-low {
    background-color: var(--success-color);
  }

  .fill-medium {
    background-color: var(--warning-color);
  }

  .fill-high {
    background-color: var(--error-color);
  }
</style>
