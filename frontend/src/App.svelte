<script lang="ts">
  import { onMount } from 'svelte';
  import { Router, Route, Link } from 'svelte-routing';
  import Sidebar from './components/Sidebar.svelte';
  import OverviewPage from './pages/OverviewPage.svelte';
  import DietTagCheckPage from './pages/DietTagCheckPage.svelte';
  import MealRoutePage from './pages/MealRoutePage.svelte';
  import MealOrderPage from './pages/MealOrderPage.svelte';
  import DietHitRatePage from './pages/DietHitRatePage.svelte';
  import CreatePage from './pages/CreatePage.svelte';
  import KanbanPage from './pages/KanbanPage.svelte';
  import RuleCalculatePage from './pages/RuleCalculatePage.svelte';

  let currentPath = window.location.pathname;

  onMount(() => {
    const handlePopState = () => {
      currentPath = window.location.pathname;
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  });

  function navigate(event: MouseEvent, path: string) {
    event.preventDefault();
    window.history.pushState({}, '', path);
    currentPath = path;
  }
</script>

<div class="app-layout">
  <Sidebar {currentPath} {navigate} />
  <main class="main-content">
    <Router url={currentPath}>
      <Route path="/" let:params>
        <OverviewPage />
      </Route>
      <Route path="/diet-tag-check" let:params>
        <DietTagCheckPage />
      </Route>
      <Route path="/meal-route" let:params>
        <MealRoutePage />
      </Route>
      <Route path="/meal-orders" let:params>
        <MealOrderPage />
      </Route>
      <Route path="/diet-hit-rate" let:params>
        <DietHitRatePage />
      </Route>
      <Route path="/create" let:params>
        <CreatePage />
      </Route>
      <Route path="/kanban" let:params>
        <KanbanPage />
      </Route>
      <Route path="/rule-calculate" let:params>
        <RuleCalculatePage />
      </Route>
    </Router>
  </main>
</div>

<style>
  .app-layout {
    display: flex;
    min-height: 100vh;
  }

  .main-content {
    flex: 1;
    margin-left: 240px;
    padding: 20px;
    background-color: var(--bg-color);
    min-height: 100vh;
  }
</style>
