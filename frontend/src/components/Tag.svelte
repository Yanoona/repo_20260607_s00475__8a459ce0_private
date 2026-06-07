<script lang="ts">
  export let text: string;
  export let type: 'default' | 'success' | 'warning' | 'error' | 'info' = 'default';
  export let closable: boolean = false;
  export let onClose: () => void = () => {};
</script>

<span class="tag tag-{type}">
  {text}
  {#if closable}
    <button class="tag-close" on:click={onClose}>×</button>
  {/if}
</span>

<style>
  .tag {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 1.5;
  }

  .tag-default {
    background: #fafafa;
    color: var(--text-color);
    border: 1px solid var(--border-color);
  }

  .tag-success {
    background: #f6ffed;
    color: var(--success-color);
    border: 1px solid #b7eb8f;
  }

  .tag-warning {
    background: #fffbe6;
    color: var(--warning-color);
    border: 1px solid #ffe58f;
  }

  .tag-error {
    background: #fff2f0;
    color: var(--error-color);
    border: 1px solid #ffccc7;
  }

  .tag-info {
    background: #e6f7ff;
    color: var(--primary-color);
    border: 1px solid #91d5ff;
  }

  .tag-close {
    border: none;
    background: none;
    cursor: pointer;
    font-size: 14px;
    margin-left: 4px;
    padding: 0;
    line-height: 1;
    opacity: 0.6;
  }

  .tag-close:hover {
    opacity: 1;
  }
</style>
