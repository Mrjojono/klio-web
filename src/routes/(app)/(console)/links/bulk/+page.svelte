<script lang="ts">
	import EditorsOnly from '#lib/features/workspace/components/EditorsOnly.svelte';
	import BulkCreate from '#lib/features/links/components/BulkCreate.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
</script>

<nav class="crumbs muted"><a href="/links">Links</a> / Bulk create</nav>
<PageHeader title="Bulk create" subtitle="Shorten a list of links at once. Each destination is checked like a single link." />
<EditorsOnly><BulkCreate /></EditorsOnly>

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
</style>
