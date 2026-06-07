<script lang="ts">
  import { statusLabels } from '../types/index';

  export let currentPath: string;
  export let navigate: (event: MouseEvent, path: string) => void;

  const menuItems = [
    { path: '/', label: '业务总览', icon: '📊' },
    { path: '/diet-tag-check', label: '核对忌口标签', icon: '🏷️' },
    { path: '/meal-route', label: '配送路线复核', icon: '🚚' },
    { path: '/meal-orders', label: '餐食订单详情', icon: '📋' },
    { path: '/diet-hit-rate', label: '忌口命中率分析', icon: '📈' },
    { path: '/create', label: '核心对象创建', icon: '➕' },
    { path: '/kanban', label: '流转看板', icon: '📌' },
    { path: '/rule-calculate', label: '规则计算', icon: '⚙️' }
  ];
</script>

<aside class="sidebar">
  <div class="sidebar-header">
    <h1 class="sidebar-title">机构餐食配送工作台</h1>
  </div>
  <nav class="sidebar-nav">
    {#each menuItems as item}
      <a
        href={item.path}
        class="nav-item"
        class:active={currentPath === item.path}
        on:click={(e) => navigate(e, item.path)}
      >
        <span class="nav-icon">{item.icon}</span>
        <span class="nav-label">{item.label}</span>
      </a>
    {/each}
  </nav>
</aside>

<style>
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    width: 240px;
    height: 100vh;
    background: #001529;
    color: #fff;
    overflow-y: auto;
  }

  .sidebar-header {
    padding: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .sidebar-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
  }

  .sidebar-nav {
    padding: 12px 0;
  }

  .nav-item {
    display: flex;
    align-items: center;
    padding: 12px 20px;
    color: rgba(255, 255, 255, 0.65);
    text-decoration: none;
    transition: all 0.3s;
  }

  .nav-item:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
  }

  .nav-item.active {
    color: #fff;
    background: var(--primary-color);
  }

  .nav-icon {
    margin-right: 10px;
    font-size: 16px;
  }

  .nav-label {
    font-size: 14px;
  }
</style>
