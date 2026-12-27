<script lang="ts">
	import { formatInt } from '#lib/utils/format.ts';
	import type { Place, Row } from '../map/places.ts';

	/** Pays, ou villes du pays filtré, reliés à la carte : survoler montre, cliquer filtre. */
	let { rows, country, onselect, onworld, onfocus, searchable = false }: {
		rows: Row[];
		country?: string;
		onselect: (place: Place) => void;
		onworld: () => void;
		onfocus: (row: Row | null) => void;
		searchable?: boolean;
	} = $props();
	const MAX_ROWS = 100;
	let search = $state('');
	const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	const kept = $derived(searchable && search.trim() ? rows.filter((r) => plain(r.label).includes(plain(search.trim()))) : rows);
	const most = $derived(Math.max(1, ...rows.map((r) => r.clicks)));
</script>

<div class="side">
	<div class="head">
		<strong>{country ? `Cities in ${country}` : 'Countries'}</strong>
		{#if country}<button type="button" class="world" onclick={onworld}>Whole world</button>{/if}
	</div>
	{#if searchable && rows.length > 8}<input type="search" aria-label="Find a place" placeholder="Find a place" bind:value={search} />{/if}
	{#if kept.length}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<ol tabindex="0" aria-label={country ? 'Cities by clicks' : 'Countries by clicks'} onmouseleave={() => onfocus(null)}>
			{#each kept.slice(0, MAX_ROWS) as r (r.key)}
				<li>
					<button type="button" disabled={Boolean(country) && !r.place.city} onmouseenter={() => onfocus(r)} onfocus={() => onfocus(r)} onblur={() => onfocus(null)} onclick={() => { onfocus(null); onselect(r.place); }}>
						<span class="name">{r.label}</span><span class="num">{formatInt(r.clicks)}</span>
						<span class="bar" style:width="{(r.clicks / most) * 100}%"></span>
					</button>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="muted">{search ? 'No place with this name.' : 'No located clicks here.'}</p>
	{/if}
</div>

<style>
	.side { min-width: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
	.head { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-height: 28px; }
	.world { min-height: 28px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); font: inherit; font-size: 12px; cursor: pointer; }
	.world:hover { background: var(--hover); }
	input { height: 36px; padding: 0 10px; font: inherit; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); }
	input:focus-visible { outline: 2px solid var(--teal); outline-offset: 1px; }
	ol { list-style: none; margin: 0; padding: 0; max-height: 440px; overflow-y: auto; }
	li button { position: relative; display: flex; justify-content: space-between; gap: 12px; width: 100%; padding: 8px 10px; border: 0; border-radius: var(--radius-sm); background: none; font: inherit; text-align: left; cursor: pointer; }
	li button:hover, li button:focus-visible { background: var(--hover); }
	li button:disabled { color: var(--muted); cursor: default; }
	.name { min-width: 0; overflow-wrap: anywhere; }
	.num { font-variant-numeric: tabular-nums; }
	.bar { position: absolute; left: 10px; bottom: 3px; height: 2px; max-width: calc(100% - 20px); border-radius: 1px; background: var(--teal); }
	p { margin: 0; font-size: 12px; }
	@media (max-width: 900px) { ol { max-height: 240px; } }
</style>
