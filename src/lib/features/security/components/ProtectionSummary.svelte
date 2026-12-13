<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getSecuritySummary } from '../api.ts';
	import { ACTION } from '../verdict.ts';

	let { days = 7 }: { days?: number } = $props();
	const summary = resource(() => getSecuritySummary(days));
</script>

{#if summary.data}
	<ul>
		{#each Object.entries(ACTION) as [key, meta] (key)}
			<li>
				<Badge tone={meta.tone}>{meta.label}</Badge>
				<span class="num">{formatInt(summary.data.byAction[key as keyof typeof ACTION] ?? 0)}</span>
			</li>
		{/each}
	</ul>
	{#if summary.data.topBlockedHosts.length}
		<p class="muted">Most blocked: <span class="mono">{summary.data.topBlockedHosts[0].host}</span></p>
	{/if}
{:else if summary.error}
	<p class="muted">{summary.error.message}</p>
{/if}

<style>
	ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
	li { display: flex; justify-content: space-between; align-items: center; font-size: 14px; }
	p { margin: 14px 0 0; font-size: 13px; }
</style>
