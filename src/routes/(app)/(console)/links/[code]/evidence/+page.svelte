<script lang="ts">
	import { page } from '$app/state';
	import { getEvidence, type Evidence } from '#lib/features/evidence/api.ts';
	import { CONCLUSION, conclude } from '#lib/features/evidence/verdict.ts';
	import { actor, FIELD, payload, show, TITLE } from '#lib/features/links/history.ts';
	import { RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { formatDateTime, formatInt, shortHash } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	/** Rapport de preuves d'un lien : à imprimer (PDF) ou à télécharger pour être revérifié. */
	const code = $derived(page.params.code!);
	let days = $state('all');
	const report = resource(() => getEvidence(code, days === 'all' ? {} : { from: sinceDays(+days) }));
	const PERIODS = [{ value: 'all', label: 'Since the link was created' }, ...RANGES];
	/** Le fichier contient tout ; la page imprimée reste lisible. */
	const SHOWN = 100;
	const VERDICT = { intact: ['teal', 'Intact'], altered: ['red', 'Altered'], pending: ['stone', 'Not sealed yet'] } as const;

	function download(data: Evidence) {
		const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
		const a = Object.assign(document.createElement('a'), { href: url, download: `klio-evidence-${code}-${data.generatedAt.slice(0, 10)}.json` });
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<nav class="crumbs muted no-print"><a href="/links">Links</a> / <a class="mono" href="/links/{code}">/{code}</a> / Evidence report</nav>
<PageHeader title="Evidence report" subtitle="What happened to /{code}, with the proof that these records were not changed." />

<div class="tools no-print">
	<Select aria-label="Period" bind:value={days} options={PERIODS} />
	<Button variant="secondary" disabled={!report.data} onclick={() => report.data && download(report.data)}>Download report file</Button>
	<Button disabled={!report.data} onclick={() => window.print()}>Print or save as PDF</Button>
</div>

{#if report.error}
	<Notice title={report.error.status === 404 ? 'Link not found' : 'Could not build the report'}>{report.error.message}</Notice>
{:else if report.data}
	{@const r = report.data}
	{@const c = CONCLUSION[conclude(r)]}
	<div class="report" class:loading={report.loading} aria-busy={report.loading}>
		<Notice tone={c.tone} title={c.title}>{c.text}</Notice>
		{#if r.summary.truncated}
			<Notice tone="linen" title="This report is incomplete">Only the first {formatInt(r.summary.clicks)} clicks of the period are included. Choose a shorter period to get the others.</Notice>
		{/if}

		<Card title="Link">
			<dl>
				<dt>Short code</dt><dd class="mono">/{r.link.code}</dd>
				<dt>Destination</dt><dd>{r.link.targetUrl}</dd>
				<dt>Status</dt><dd>{r.link.status.toLowerCase()}</dd>
				<dt>Created</dt><dd>{formatDateTime(r.link.createdAt)}</dd>
				<dt>Period</dt><dd>{formatDateTime(r.period.from)} – {formatDateTime(r.period.to)}</dd>
				<dt>Generated</dt><dd>{formatDateTime(r.generatedAt)}</dd>
				<dt>Records</dt><dd>{formatInt(r.summary.intact)} intact · {formatInt(r.summary.altered)} altered · {formatInt(r.summary.pending)} not sealed yet</dd>
			</dl>
		</Card>

		<Card title="History" padded={false}>
			{#if r.history.length}
				<div class="scroll"><table class="table">
					<thead><tr><th>When</th><th>Event</th><th>Detail</th><th>Proof</th></tr></thead>
					<tbody>
						{#each r.history as e (e.entryId)}
							{@const p = payload(e.payload)}
							<tr>
								<td>{formatDateTime(new Date(e.occurredAtMs).toISOString())}</td>
								<td>{TITLE[e.kind] ?? e.kind} <span class="muted">{actor(p)}</span></td>
								<td class="wrap">
									{#each Object.entries(p.changes ?? {}) as [field, change] (field)}
										<div>{FIELD[field] ?? field}: <span class="muted">{show(change.from)}</span> → {show(change.to)}</div>
									{:else}{p.reason ? `Reason: ${p.reason}` : '—'}{/each}
								</td>
								<td><Badge tone={VERDICT[e.verdict][0]}>{VERDICT[e.verdict][1]}</Badge></td>
							</tr>
						{/each}
					</tbody>
				</table></div>
			{:else}<p class="pad muted">No recorded history for this link.</p>{/if}
		</Card>

		<Card title="Clicks · {formatInt(r.summary.clicks)}" padded={false}>
			{#if r.clicks.length}
				<div class="scroll"><table class="table">
					<thead><tr><th>When</th><th>Country</th><th>Kind</th><th>Destination</th><th>Fingerprint</th><th>Proof</th></tr></thead>
					<tbody>
						{#each r.clicks.slice(0, SHOWN) as k (k.clickId)}
							<tr>
								<td>{formatDateTime(new Date(k.clickedAtMs).toISOString())}</td>
								<td>{k.countryCode ?? '—'}</td>
								<td>{k.isBot ? 'Bot' : 'Person'}</td>
								<td class="wrap">{k.destinationUrl ?? '—'}</td>
								<td class="mono">{k.inclusion ? shortHash(k.inclusion.leaf) : '—'}</td>
								<td><Badge tone={VERDICT[k.verdict][0]}>{VERDICT[k.verdict][1]}</Badge></td>
							</tr>
						{/each}
					</tbody>
				</table></div>
				{#if r.clicks.length > SHOWN}<p class="pad muted">{formatInt(r.clicks.length - SHOWN)} more clicks are in the report file.</p>{/if}
			{:else}<p class="pad muted">No clicks in this period.</p>{/if}
		</Card>

		<Card title="Sealed batches" padded={false}>
			{#if r.anchors.length}
				<div class="scroll"><table class="table">
					<thead><tr><th>Batch root</th><th>Records</th><th>Sealed</th><th>Blockchain</th></tr></thead>
					<tbody>
						{#each r.anchors as a (a.id)}
							<tr>
								<td class="mono wrap">{a.merkleRoot}</td>
								<td>{formatInt(a.leafCount)}</td>
								<td>{formatDateTime(a.createdAt)}</td>
								<td>
									{#if !a.batchIntact}<Badge tone="red">Batch altered</Badge>
									{:else if a.onChain === false}<Badge tone="red">Not found on chain</Badge>
									{:else if a.onChain}
										{#if a.explorerUrl}<a href={a.explorerUrl} target="_blank" rel="noreferrer">Published</a>{:else}Published{/if}
									{:else}<span class="muted">Not published</span>{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table></div>
			{:else}<p class="pad muted">No sealed batch yet.</p>{/if}
		</Card>

		<Card title="How to check this report">
			<p>Each record is turned into a fingerprint. Fingerprints are grouped into a tree whose root seals the whole batch: changing a record changes its fingerprint, which no longer leads to the root.</p>
			<p>The report file can be checked without Klio: <code>bun run evidence:verify report.json --rpc &lt;url&gt; --contract &lt;address&gt;</code></p>
			{#if r.registry}<p class="muted">Registry contract <span class="mono">{r.registry.contractAddress}</span>, chain {r.registry.chainId}.</p>{/if}
			<p class="muted">This report shows that the listed records exist and were not changed. It cannot show that no other record was ever deleted, and an IP address is only kept as an irreversible fingerprint.</p>
		</Card>
	</div>
{:else}
	<p class="muted">Building the report…</p>
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	.tools { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
	.report { display: flex; flex-direction: column; gap: 16px; }
	.loading { opacity: 0.55; }
	dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; margin: 0; font-size: 14px; }
	dt { color: var(--muted); }
	dd { margin: 0; overflow-wrap: anywhere; }
	.scroll { overflow-x: auto; }
	.wrap { overflow-wrap: anywhere; min-width: 160px; }
	.pad { margin: 0; padding: 16px; font-size: 13px; }
	p { margin: 0 0 8px; font-size: 14px; }
	code { overflow-wrap: anywhere; }
	@media print {
		.no-print { display: none; }
		.scroll { overflow: visible; }
		.report { font-size: 11px; }
		.report :global(table) { font-size: 11px; }
		.report :global(tr) { break-inside: avoid; }
	}
</style>
