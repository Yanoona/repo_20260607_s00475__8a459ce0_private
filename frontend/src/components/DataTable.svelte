<script lang="ts">
  export let headers: string[];
  export let rows: Record<string, unknown>[];
  export let keyField: string = 'id';
</script>

<div class="table-wrapper">
  <table class="table">
    <thead>
      <tr>
        {#each headers as header}
          <th>{header}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each rows as row}
        <tr>
          <slot name="row" {row} />
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .table-wrapper {
    overflow-x: auto;
  }

  .table {
    width: 100%;
    border-collapse: collapse;
  }

  .table th,
  .table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
  }

  .table th {
    background-color: #fafafa;
    font-weight: 600;
  }

  .table tr:hover {
    background-color: #f5f5f5;
  }
</style>
