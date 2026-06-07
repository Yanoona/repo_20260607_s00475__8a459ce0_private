<script lang="ts">
  export let items: { time: string; content: string }[];
</script>

<div class="timeline">
  {#each items as item, i}
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-content">
        <div class="timeline-time">{item.time}</div>
        <div class="timeline-text">{item.content}</div>
      </div>
    </div>
  {/each}
</div>

<style>
  .timeline {
    position: relative;
    padding-left: 24px;
  }

  .timeline-item {
    position: relative;
    padding-bottom: 20px;
  }

  .timeline-item:last-child {
    padding-bottom: 0;
  }

  .timeline-dot {
    position: absolute;
    left: -24px;
    top: 4px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background-color: var(--primary-color);
    border: 2px solid #fff;
    box-shadow: 0 0 0 2px var(--primary-color);
  }

  .timeline-item:not(:last-child)::after {
    content: '';
    position: absolute;
    left: -19px;
    top: 16px;
    width: 2px;
    height: calc(100% - 4px);
    background-color: var(--border-color);
  }

  .timeline-content {
    padding-left: 8px;
  }

  .timeline-time {
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: 4px;
  }

  .timeline-text {
    font-size: 14px;
  }
</style>
