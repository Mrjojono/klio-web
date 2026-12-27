<script lang="ts">
	import { credits, SOURCE_LABEL } from '#lib/features/overview/credits.ts';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { formatInt, formatPercent } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getAccuracy } from '../api.ts';

	/** Erreur réelle de chaque base IP : sa réponse comparée au lieu du QR code scanné. */
	const accuracy = resource(getAccuracy);
	/** En dessous, un classement ne veut rien dire. */
	const ENOUGH = 30;
	let network = $state('all');
	const rows = $derived((accuracy.data?.items ?? []).filter((r) => r.network === network));
	const few = $derived(rows.some((r) => r.clicks < ENOUGH));
	const NETWORKS = [{ value: 'all', label: 'All networks' }, { value: 'isp', label: 'Home / office' }, { value: 'mobile', label: 'Mobile networks' }];
	const km = (n: number) => `${n < 10 ? n.toFixed(1) : formatInt(Math.round(n))} km`;
</script>

<Card title="How accurate are IP locations?">
	{#snippet actions()}<Select aria-label="Network" bind:value={network} options={NETWORKS} />{/snippet}
	{#if accuracy.error}
		<Notice title="Could not load the comparison">{accuracy.error.message}</Notice>
	{:else if accuracy.data}
		<p>Klio compares the city it reads from each IP address with the real place of the QR code, over the last 90 days.</p>
		{#if rows.length}
			<div class="scroll">
				<table class="table" aria-label="Accuracy by database">
					<thead><tr><th>Database</th><th class="num">Scans</th><th class="num">Typical error</th><th class="num">9 in 10 within</th><th class="num">Less than 50 km off</th></tr></thead>
					<tbody>
						{#each rows as r (r.source)}
							<tr><td>{SOURCE_LABEL[r.source] ?? r.source}</td><td class="num">{formatInt(r.clicks)}</td><td class="num">{km(r.medianKm)}</td><td class="num">{km(r.p90Km)}</td><td class="num">{formatPercent(r.within50Km)}</td></tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if few}<p class="muted">Fewer than {ENOUGH} scans on some rows: too few to rank the databases.</p>{/if}
		{:else}
			<p class="muted">Nothing to compare yet. Scans of your QR codes will fill this table.</p>
		{/if}
		<p class="muted small">
			Databases in use: {accuracy.data.sources.map((s) => SOURCE_LABEL[s]).join(', ') || 'none'}.
			<!-- Textes fixes de credits.ts, jamais des données. -->
			{#each credits(accuracy.data.sources) as c (c)}<span>{@html c}.</span>{' '}{/each}
		</p>
	{/if}
</Card>

<style>
	p { margin: 0 0 12px; font-size: 14px; }
	.small { margin: 12px 0 0; font-size: 12px; }
	.small :global(a) { color: inherit; }
	.scroll { overflow-x: auto; margin-bottom: 12px; }
</style>
