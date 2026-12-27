<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import { formatDateTime } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { listClicks } from '../api.ts';
	import { device, network, place, source } from '../clickMeta.ts';

	let { code }: { code: string } = $props();
	let showBots = $state(false);
	const clicks = paged((cursor) => listClicks(code, cursor, showBots));
</script>

<div class="bar">
	<Checkbox label="Show bots and scanners" hint="Link previews and e-mail security scanners (data center networks)." bind:checked={showBots} />
</div>

{#if clicks.error}
	<p class="muted pad">{clicks.error.message}</p>
{:else if clicks.items.length}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" tabindex="0" role="region" aria-label="Recent clicks">
		<table class="table">
			<thead><tr><th>When</th><th>Where</th><th>Network</th><th>Device</th><th>Language</th><th>Source</th></tr></thead>
			<tbody>
				{#each clicks.items as c (c.id)}
					{@const where = place(c)}
					{@const dev = device(c)}
					<tr>
						<td>
							<span class="main">{formatDateTime(c.clickedAt)}</span>
							{#if c.isBot || c.network === 'proxy' || c.anchored}
								<span class="tags">
									{#if c.network === 'hosting'}<Badge tone="rose">Scanner</Badge>
									{:else if c.isBot}<Badge tone="stone">Bot</Badge>{/if}
									{#if c.network === 'proxy'}<Badge tone="linen">VPN</Badge>{/if}
									{#if c.anchored}<Badge tone="teal">Anchored</Badge>{/if}
								</span>
							{/if}
						</td>
						<td><span class="main">{where.main}</span>{#if where.sub}<span class="sub">{where.sub}</span>{/if}{#if c.cityRisk === 'high'}<span class="sub" title="The city comes from the IP address, which often points to the network operator.">City often wrong</span>{/if}</td>
						<td class="muted"><span class="main ellipsis" title="{network(c)}{c.asn ? ` · AS${c.asn}` : ''}">{network(c)}</span></td>
						<td><span class="main">{dev.main}</span>{#if dev.sub}<span class="sub">{dev.sub}</span>{/if}</td>
						<td class="muted mono">{c.language ?? '—'}</td>
						<td class="muted ellipsis">{source(c)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{:else if !clicks.loading}
	<p class="muted pad">{showBots ? 'No clicks yet.' : 'No human clicks yet.'}</p>
{/if}
<LoadMore hasMore={clicks.hasMore} loading={clicks.loading} onmore={clicks.more} />

<style>
	.bar { padding: 12px 16px; border-bottom: 1px solid var(--border-soft); }
	.scroll { overflow-x: auto; }
	.pad { margin: 0; padding: 20px; font-size: 14px; }
	table { min-width: 980px; }
	td { white-space: nowrap; }
	.main, .sub { display: block; }
	.main.ellipsis { max-width: 220px; }
	.sub { font-size: 12px; color: var(--muted); }
	.tags { display: flex; gap: 6px; margin-top: 2px; }
</style>
