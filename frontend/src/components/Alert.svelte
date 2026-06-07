<script lang="ts">
  export let type: 'success' | 'error' | 'warning' | 'info' = 'info';
  export let message: string;
  export let onClose: () => void = () => {};

  $: alertClass = `alert alert-${type}`;
</script>

{#if message}
  <div class={alertClass}>
    <span class="alert-message">{message}</span>
    <button class="alert-close" on:click={onClose}>×</button>
  </div>
{/if}

<style>
  .alert {
    display: flex;
    justify-content: space-between;
    align-items: center;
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

  .alert-warning {
    background: #fffbe6;
    color: var(--warning-color);
    border: 1px solid #ffe58f;
  }

  .alert-info {
    background: #e6f7ff;
    color: var(--primary-color);
    border: 1px solid #91d5ff;
  }

  .alert-message {
    flex: 1;
  }

  .alert-close {
    border: none;
    background: none;
    cursor: pointer;
    font-size: 18px;
    padding: 0 4px;
    opacity: 0.6;
  }

  .alert-close:hover {
    opacity: 1;
  }
</style>
