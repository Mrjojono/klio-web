<script lang="ts">
	import { page } from '$app/state';
	import { getLink, getLinkStats, qrUrl } from '#lib/features/links/api.ts';
	import Breakdown from '#lib/features/links/components/Breakdown.svelte';
	import ClickChart from '#lib/features/links/components/ClickChart.svelte';
	import StatusBadge from '#lib/features/links/components/StatusBadge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { clipboard } from '#lib/utils/clipboard.svelte.ts';
	import { formatDateTime, formatInt, formatRelative } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const code = $derived(page.params.code!);
	const link = resource(() => getLink(code));
	const stats = resource(() => getLinkStats(code, { interval: 'day' }));
	const clip = clipboard();
</script>

<nav class="crumbs muted"><a href="/links">Links</a> / <span class="mono">/{code}</span></nav>

{#if link.error}
	<Notice title={link.error.status === 404 ? 'Link not found' : 'Could not load this link'}>{link.error.message}</Notice>
{:else if link.data}
	{@const l = link.data}
	<header>
		<div>
			<h1><span class="mono">{l.shortUrl.replace(/^https?:\/\//, '')}</span> <StatusBadge status={l.status} /></h1>
			<p class="muted">A short link to <a href={l.targetUrl} target="_blank" rel="noreferrer">{l.targetUrl}</a></p>
		</div>
		<Button variant="secondary" onclick={() => clip.copy(l.shortUrl)}>
			<Icon name={clip.copied ? 'check' : 'copy'} size={15} />{clip.copied ? 'Copied' : 'Copy link'}
		</Button>
	</header>

	{#if l.status === 'BLOCKED'}
		<Notice title="Blocked for safety">Reason: {l.security.blockedReason ?? 'unknown'} · {formatDateTime(l.security.blockedAt)}</Notice>
	{/if}

	<div class="grid">
		<Card title="Clicks">
			{#if stats.data}
				<p class="big">{formatInt(stats.data.summary.clicks)} <span class="muted">clicks · {formatInt(stats.data.summary.uniqueVisitors)} visitors</span></p>
				<ClickChart series={stats.data.timeseries} />
			{:else if stats.error}
				<Notice>{stats.error.message}</Notice>
			{/if}
		</Card>
		<Card title="Scan to open">
			<img src={qrUrl(l, 200)} alt="QR code" width="200" height="200" />
			<dl>
				<dt>Created</dt><dd>{formatDateTime(l.createdAt)}</dd>
				<dt>Last click</dt><dd>{formatRelative(stats.data?.summary.lastClickAt)}</dd>
				<dt>Risk score</dt><dd>{l.security.riskScore ?? '—'} / 100 · scanned {formatRelative(l.security.lastScanAt)}</dd>
			</dl>
		</Card>
	</div>

	{#if stats.data}
		{@const b = stats.data.breakdowns}
		<div class="grid3">
			<Card title="Countries"><Breakdown rows={b.country} /></Card>
			<Card title="Referrers"><Breakdown rows={b.refererHost} /></Card>
			<Card title="Devices"><Breakdown rows={b.device} /></Card>
		</div>
	{/if}
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
	h1 { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 28px; font-weight: 400; }
	header p { margin: 6px 0 0; }
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
	.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
	.big { margin: 0 0 16px; font-size: 28px; font-weight: 600; }
	.big span { font-size: 14px; font-weight: 400; }
	img { display: block; margin: 0 auto 16px; }
	dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; margin: 0; font-size: 13px; }
	dt { color: var(--muted); }
	dd { margin: 0; }
	@media (max-width: 1000px) { .grid, .grid3 { grid-template-columns: 1fr; } }
</style>
