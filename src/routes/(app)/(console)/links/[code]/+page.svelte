<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { page } from '$app/state';
	import { clicksCsvUrl, getLink, getLinkStats, qrUrl } from '#lib/features/links/api.ts';
	import LiveClicks from '#lib/features/live/components/LiveClicks.svelte';
	import ClicksTable from '#lib/features/links/components/ClicksTable.svelte';
	import ConversionsTable from '#lib/features/links/components/ConversionsTable.svelte';
	import LinkActions from '#lib/features/links/components/LinkActions.svelte';
	import LinkCampaigns from '#lib/features/links/components/LinkCampaigns.svelte';
	import LinkHistory from '#lib/features/links/components/LinkHistory.svelte';
	import { RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import Select from '#lib/ui/Select.svelte';
	import LinkSettings from '#lib/features/links/components/LinkSettings.svelte';
	import RoutingEditor from '#lib/features/links/components/RoutingEditor.svelte';
	import StatusBadge from '#lib/features/links/components/StatusBadge.svelte';
	import WebhookCard from '#lib/features/links/components/WebhookCard.svelte';
	import Breakdown from '#lib/ui/Breakdown.svelte';
	import Card from '#lib/ui/Card.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { formatDateTime, formatInt, formatRelative, plural } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const code = $derived(page.params.code!);
	const link = resource(() => getLink(code));
	let days = $state('30');
	// Intervalle choisi par l'API selon la durée (heure, jour, semaine ou mois).
	const stats = resource(() => getLinkStats(code, { from: sinceDays(+days) }));
	const all = (dimension: string, linkId: string) => `/analytics/breakdown/${dimension}?days=${days}&linkId=${linkId}`;
	const verifyUrl = (shortUrl: string) => `${new URL(shortUrl).origin}/verify/${code}`;
</script>

<svelte:head><title>/{code} · Klio</title></svelte:head>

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
		<LinkActions link={l} onchange={link.set} />
	</header>

	{#if l.status === 'BLOCKED'}
		<Notice title="Blocked for safety">Reason: {l.security.blockedReason ?? 'unknown'} · {formatDateTime(l.security.blockedAt)}</Notice>
	{/if}

	<div class="grid">
		<Card title="Clicks">
			{#snippet actions()}<Select aria-label="Period" bind:value={days} options={RANGES} />{/snippet}
			{#if stats.data}
				<p class="big">{formatInt(stats.data.summary.clicks)} <span class="muted">{stats.data.summary.clicks === 1 ? 'click' : 'clicks'} · {plural(stats.data.summary.uniqueVisitors, 'visitor')}</span></p>
				<ClickChart series={stats.data.timeseries} range={stats.data.range} />
				<a class="more" href="/analytics?days={days}&linkId={l.id}">Explore and filter these clicks</a>
			{:else if stats.error}
				<Notice>{stats.error.message}</Notice>
			{/if}
		</Card>
		<Card title="Scan to open">
			<img src={qrUrl(l, 200)} alt="QR code" width="200" height="200" />
			<dl>
				<dt>Created</dt><dd>{formatDateTime(l.createdAt)}</dd>
				<dt>Last click</dt><dd>{formatRelative(stats.data?.summary.lastClickAt)}</dd>
				<dt>Limits</dt><dd>{l.maxClicks ? `${formatInt(l.clicksRemaining ?? 0)} clicks left` : 'No click limit'} · {l.expiresAt ? `expires ${formatDateTime(l.expiresAt)}` : 'no expiry'}</dd>
				<dt>Risk score</dt><dd>{l.security.riskScore ?? '—'} / 100 · scanned {formatRelative(l.security.lastScanAt)}</dd>
				{#if l.publicStats}
					<dt>Public</dt><dd><a href={verifyUrl(l.shortUrl)} target="_blank" rel="noreferrer">Verification page <Icon name="external" size={12} /></a></dd>
				{/if}
			</dl>
		</Card>
	</div>

	{#if stats.data}
		{@const b = stats.data.breakdowns}
		<div class="grid3">
			{#each [['country', 'Countries'], ['region', 'Regions'], ['language', 'Languages']] as [key, title] (key)}
				<Card {title}>
					{#snippet actions()}<a class="more" href={all(key, l.id)}>See all</a>{/snippet}
					<Breakdown rows={b[key as 'country']} />
				</Card>
			{/each}
			<Card title="Networks">
				{#snippet actions()}<a class="more" href={all('asOrg', l.id)}>See all</a>{/snippet}
				<Breakdown rows={b.asOrg} empty="Needs the ASN database (bun run geo:download)." />
			</Card>
			<Card title="Devices"><Breakdown rows={b.device} /></Card>
			<Card title="Sources"><Breakdown rows={b.utmSource.length ? b.utmSource : b.refererHost} /></Card>
		</div>
	{/if}

	<Card title="Settings"><LinkSettings link={l} onsaved={link.set} /></Card>
	<div class="grid2">
		<Card title="Marketing campaigns"><LinkCampaigns {code} /></Card>
		<Card title="History"><LinkHistory linkId={l.id} /></Card>
	</div>
	{#if session.canEdit || l.routing}<Card title="Routing"><RoutingEditor link={l} onsaved={link.set} /></Card>{/if}
	{#if session.canEdit || l.webhookConfigured}<Card title="Webhook"><WebhookCard link={l} onchange={link.set} /></Card>{/if}

	<Card title="Live"><LiveClicks {code} /></Card>

	<Card title="Recent clicks" padded={false}>
		{#snippet actions()}
			<a class="more" href={clicksCsvUrl(code)} download><Icon name="download" size={14} /> Export CSV</a>
		{/snippet}
		<ClicksTable {code} />
	</Card>

	{#if l.trackConversions}
		<Card title="Conversions" padded={false}><ConversionsTable {code} /></Card>
	{/if}
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
	h1 { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin: 0; font-size: 28px; font-weight: 400; overflow-wrap: anywhere; }
	h1 .mono { min-width: 0; }
	header > div, .grid > :global(*), .grid2 > :global(*), .grid3 > :global(*) { min-width: 0; }
	header p { overflow-wrap: anywhere; }
	header p { margin: 6px 0 0; }
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
	.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
	.grid2 { display: grid; grid-template-columns: 1fr 2fr; gap: 16px; align-items: start; }
	.big { margin: 0 0 16px; font-size: 28px; font-weight: 600; }
	.big span { font-size: 14px; font-weight: 400; }
	img { display: block; margin: 0 auto 16px; background: #fff; border-radius: var(--radius); }
	dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; margin: 0; font-size: 13px; }
	dt { color: var(--muted); }
	dd { margin: 0; }
	.more { display: inline-flex; min-height: 24px; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); }
	@media (max-width: 1000px) { .grid, .grid2, .grid3 { grid-template-columns: minmax(0, 1fr); } }
	@media (max-width: 640px) { h1 { font-size: 20px; } }
</style>
