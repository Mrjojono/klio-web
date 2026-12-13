<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Card from '#lib/ui/Card.svelte';
	import type { Scan } from '../types.ts';
	import { VERDICT } from '../verdict.ts';

	let { scan }: { scan: Scan } = $props();
	const verdict = $derived(VERDICT[scan.verdict]);
</script>

<Card title="Result">
	{#snippet actions()}<Badge tone={verdict.tone}>{verdict.label} · {scan.score}/100</Badge>{/snippet}
	<dl>
		<dt>Checked URL</dt>
		<dd class="mono">{scan.url}</dd>
		<dt>Final destination</dt>
		<dd class="mono">{scan.finalUrl ?? '—'}</dd>
		{#if scan.chain.length > 1}
			<dt>Redirects</dt>
			<dd>
				<ol>
					{#each scan.chain as hop, i (i)}<li class="mono">{hop.status ?? '—'} · {hop.url}</li>{/each}
				</ol>
			</dd>
		{/if}
		<dt>Signals</dt>
		<dd>
			{#if scan.signals.length}
				<ul>
					{#each scan.signals as s (s.source + s.code)}
						<li><strong>+{s.score}</strong> {s.detail ?? s.code} <span class="muted">({s.source})</span></li>
					{/each}
				</ul>
			{:else}
				<span class="muted">Nothing suspicious found.</span>
			{/if}
		</dd>
		{#if scan.incomplete.length}
			<dt>Not checked in time</dt>
			<dd class="muted">{scan.incomplete.join(', ')}</dd>
		{/if}
	</dl>
	{#if scan.screenshotUrl}
		<img src={scan.screenshotUrl} alt="Screenshot of the final page" loading="lazy" />
	{/if}
</Card>

<style>
	dl { display: grid; grid-template-columns: 180px 1fr; gap: 10px 16px; margin: 0; }
	dt { color: var(--muted); font-size: 13px; }
	dd { margin: 0; word-break: break-all; }
	ul, ol { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; }
	img { display: block; width: 100%; margin-top: 16px; border: 1px solid var(--border); border-radius: var(--radius); }
	@media (max-width: 640px) { dl { grid-template-columns: 1fr; } }
</style>
