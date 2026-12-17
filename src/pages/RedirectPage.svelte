<script lang="ts">
  import { onMount } from "svelte";
  let { url }: { url: string } = $props();
  onMount(() => { window.location.href = url; });
</script>
<p>Redirecting…</p>
