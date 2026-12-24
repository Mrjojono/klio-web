<script lang="ts">
	import Notice from '#lib/ui/Notice.svelte';
	import { formatDateTime, formatInt } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { listOutages } from '../api.ts';

	/** Webhooks en échec répété en ce moment ; la liste se vide d'elle-même à la première réussite. */
	const outages = resource(listOutages);
</script>

{#if outages.data?.items.length}
	<Notice tone="red" title={outages.data.items.length === 1 ? 'A webhook is failing' : `${outages.data.items.length} webhooks are failing`}>
		<ul>
			{#each outages.data.items as o (o.id)}
				<li>
					{#if o.code}<a class="mono" href="/links/{o.code}">/{o.code}</a>{:else}<span class="mono">{o.endpointHost}</span>{/if}: {formatInt(o.failedCount)} failures in a row since {formatDateTime(o.startedAt)}
					({o.lastStatusCode ? `HTTP ${o.lastStatusCode}` : (o.lastError ?? 'unreachable')})
				</li>
			{/each}
		</ul>
	</Notice>
{:else if outages.error}
	<Notice title="Could not check for failing webhooks">{outages.error.message}</Notice>
{/if}

<style>
	ul { margin: 0; padding-left: 18px; }
	li { overflow-wrap: anywhere; }
</style>
