<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let open: boolean = false;
  export let title: string = '';
  export let width: string = '400px';

  const dispatch = createEventDispatcher();

  function close() {
    dispatch('close');
  }
</script>

{#if open}
  <div class="drawer-overlay" on:click={close}></div>
  <div class="drawer" class:open style="width: {width};">
    <div class="drawer-header">
      <h3>{title}</h3>
      <button class="btn btn-secondary btn-sm" on:click={close}>关闭</button>
    </div>
    <div class="drawer-body">
      <slot />
    </div>
  </div>
{/if}

<style>
  .drawer-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 999;
  }

  .drawer {
    position: fixed;
    top: 0;
    right: -500px;
    height: 100vh;
    background: var(--card-bg);
    box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
    transition: right 0.3s;
    z-index: 1000;
    overflow-y: auto;
  }

  .drawer.open {
    right: 0;
  }

  .drawer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border-color);
  }

  .drawer-header h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .drawer-body {
    padding: 20px;
  }
</style>
