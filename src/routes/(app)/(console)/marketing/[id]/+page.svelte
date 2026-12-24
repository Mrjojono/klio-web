<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { changeCampaignLinks, deleteMarketingCampaign, getCampaignStats, updateMarketingCampaign } from '#lib/features/marketing/api.ts';
	import { RANGES, sinceDays } from '#lib/features/overview/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import ClickChart from '#lib/ui/ClickChart.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import StatTile from '#lib/ui/StatTile.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatCompact, formatDate, formatInt, formatMoney, formatPercent, fromLocalInput, shortUrl, toLocalInput } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';

	const id = $derived(page.params.id!);
	// Période : celle de la campagne par défaut, ou une période glissante.
	const CAMPAIGN = 'campaign';
	let period = $state(CAMPAIGN);
	const periods = [{ value: CAMPAIGN, label: 'Campaign dates' }, ...RANGES];
	const stats = resource(() => getCampaignStats(id, period === CAMPAIGN ? {} : { from: sinceDays(+period) }));

	let codes = $state('');
	const add = action(async () => {
		const refs = codes.split(/[\s,]+/).map((c) => c.trim().replace(/^.*\//, '')).filter(Boolean);
		await changeCampaignLinks(id, { add: refs });
		codes = '';
		stats.reload();
	});
	const remove = action(async (linkId: string) => {
		await changeCampaignLinks(id, { remove: [linkId] });
		stats.reload();
	});

	let editing = $state<{ name: string; description: string; startsAt: string; endsAt: string } | null>(null);
	const save = action(async () => {
		if (!editing) return;
		await updateMarketingCampaign(id, {
			name: editing.name,
			description: editing.description.trim() || null,
			startsAt: fromLocalInput(editing.startsAt),
			endsAt: fromLocalInput(editing.endsAt)
		});
		editing = null;
		stats.reload();
	});
	const remove_ = action(async () => {
		if (!confirm('Delete this campaign? Its links are kept.')) return;
		await deleteMarketingCampaign(id);
		await goto('/marketing');
	});

	function submitLinks(e: SubmitEvent) {
		e.preventDefault();
		if (codes.trim()) add.run();
	}
	function submitEdit(e: SubmitEvent) {
		e.preventDefault();
		save.run();
	}
</script>

<nav class="crumbs muted"><a href="/marketing">Marketing campaigns</a> / {stats.data?.campaign.name ?? '…'}</nav>

{#if stats.error}
	<Notice title={stats.error.status === 404 ? 'Campaign not found' : 'Could not load this campaign'}>{stats.error.message}</Notice>
{:else if stats.data}
	{@const s = stats.data}
	{@const c = s.campaign}
	<header>
		<div>
			<h1>{c.name}</h1>
			<p class="muted">
				{c.description ?? ''}{c.description ? ' · ' : ''}{c.startsAt || c.endsAt ? `${formatDate(c.startsAt)} → ${c.endsAt ? formatDate(c.endsAt) : 'ongoing'}` : 'No dates'} · {formatInt(c.linkCount ?? 0)} links
			</p>
		</div>
		<div class="actions">
			<Select aria-label="Period" bind:value={period} options={periods} />
			<Button variant="secondary" href="/analytics/report?days=30&campaignId={c.id}">Report</Button>
			{#if session.canEdit}
			<Button variant="secondary" onclick={() => (editing = { name: c.name, description: c.description ?? '', startsAt: toLocalInput(c.startsAt), endsAt: toLocalInput(c.endsAt) })}>Edit</Button>
			<Button variant="ghost" onclick={() => remove_.run()}>Delete</Button>
			{/if}
		</div>
	</header>

	{#if editing}
		<Card title="Edit campaign">
			<form class="edit" onsubmit={submitEdit}>
				<TextField label="Name" required maxlength={100} bind:value={editing.name} />
				<TextField label="Starts" type="datetime-local" bind:value={editing.startsAt} />
				<TextField label="Ends" type="datetime-local" hint="Empty: ongoing." bind:value={editing.endsAt} />
				<div class="wide"><TextArea label="Description" rows={2} bind:value={editing.description} /></div>
				{#if save.error}<div class="wide"><Notice>{save.error.message}</Notice></div>{/if}
				<div class="wide buttons">
					<Button type="submit" loading={save.pending}>Save</Button>
					<Button variant="ghost" onclick={() => (editing = null)}>Cancel</Button>
				</div>
			</form>
		</Card>
	{/if}

	<div class="kpis">
		<StatTile label="Clicks" value={formatCompact(s.summary.clicks)} hint="{formatDate(s.range.from)} → {formatDate(s.range.to)}" />
		<StatTile label="Visitors" value="{s.summary.uniqueVisitorsEstimated ? '≈ ' : ''}{formatCompact(s.summary.uniqueVisitors)}" hint="unique" />
		<StatTile label="Leads" value={formatInt(s.conversions.leads)} hint="{formatPercent(s.conversions.leadRate)} of visitors" />
		<StatTile label="Sales" value={formatInt(s.conversions.sales)} hint="{formatPercent(s.conversions.saleRate)} of visitors" />
	</div>
	{#if s.conversions.totals.some((t) => t.amount)}
		<p class="muted revenue">
			Revenue: {s.conversions.totals.filter((t) => t.amount).map((t) => formatMoney(t.amount, t.currency)).join(' · ')}
		</p>
	{/if}

	<Card title="Clicks"><ClickChart series={s.timeseries} range={s.range} height={200} /></Card>

	<Card title="Links" padded={false}>
		<form class="addlinks" onsubmit={submitLinks}>
			{#if session.canEdit}
			<TextField label="Add links" hideLabel placeholder="Short codes or links, separated by spaces or commas" bind:value={codes} />
			<Button type="submit" variant="secondary" loading={add.pending} disabled={!codes.trim()}>Add</Button>
			{/if}
			<a class="muted" href="/links?campaignId={id}">See in the links list</a>
		</form>
		{#if add.error}<div class="pad"><Notice>{add.error.message}</Notice></div>{/if}
		{#if remove.error}<div class="pad"><Notice>{remove.error.message}</Notice></div>{/if}
		{#if s.links.length}
			<table class="table">
				<thead><tr><th>Link</th><th>Destination</th><th class="num">Clicks</th><th class="num">Visitors</th><th></th></tr></thead>
				<tbody>
					{#each s.links as l (l.linkId)}
						<tr>
							<td><a class="mono" href="/links/{l.code}">/{l.code}</a></td>
							<td class="muted ellipsis">{shortUrl(l.targetUrl, 56)}</td>
							<td class="num">{formatInt(l.clicks)}</td>
							<td class="num">{formatInt(l.uniqueVisitors)}</td>
							<td class="right">{#if session.canEdit}<Button variant="ghost" size="sm" onclick={() => remove.run(l.linkId)}>Remove</Button>{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{#if (c.linkCount ?? 0) > s.links.length}
				<p class="muted pad note">Showing the {s.links.length} links with clicks in this period out of {formatInt(c.linkCount ?? 0)}. <a href="/links?campaignId={id}">See all links</a></p>
			{/if}
		{:else}
			<p class="muted pad note">{(c.linkCount ?? 0) ? 'No clicks on these links in this period.' : session.canEdit ? 'No links yet: add short codes above.' : 'No links yet.'}</p>
		{/if}
	</Card>
{/if}

<style>
	.crumbs { font-size: 13px; }
	.crumbs a { color: var(--muted); }
	header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
	h1 { margin: 0; font-size: 28px; font-weight: 400; }
	header p { margin: 6px 0 0; }
	.actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
	.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
	.revenue { margin: 0; font-size: 13px; }
	.edit { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px 16px; align-items: start; }
	.wide { grid-column: 1 / -1; }
	.buttons { display: flex; gap: 8px; }
	.addlinks { display: flex; gap: 12px; align-items: center; padding: 16px; flex-wrap: wrap; font-size: 13px; }
	.addlinks > :global(:first-child) { flex: 1 1 320px; }
	.pad { padding: 0 16px 16px; }
	.note { margin: 0; padding-top: 12px; font-size: 13px; }
	.right { text-align: right; }
	a { color: var(--ink); }
	@media (max-width: 720px) { .edit { grid-template-columns: 1fr; } }
</style>
