<script lang="ts">
	import type { AuditEntry } from '#lib/features/audit/types.ts';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { formatDateTime } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { linkHistory } from '../groups.ts';

	/** Historique d'un lien : création, modifications (avant → après), blocages, suppression. */
	let { linkId }: { linkId: string } = $props();
	const entries = paged((cursor) => linkHistory(linkId, cursor));

	const TITLE: Record<string, string> = {
		'link.created': 'Created',
		'link.updated': 'Changed',
		'link.deleted': 'Deleted',
		'link.blocked': 'Blocked',
		'link.unblocked': 'Unblocked',
		'scan.completed': 'Security scan'
	};
	const FIELD: Record<string, string> = {
		targetUrl: 'Destination',
		title: 'Title',
		description: 'Description',
		imageUrl: 'Image',
		tags: 'Tags',
		routing: 'Routing',
		trackConversions: 'Track conversions',
		publicStats: 'Public statistics',
		securityMode: 'Click protection',
		domainHost: 'Domain',
		folderId: 'Folder',
		expiresAt: 'Expiry',
		maxClicks: 'Max clicks',
		status: 'Status',
		password: 'Password',
		webhookUrl: 'Webhook'
	};

	function show(v: unknown): string {
		if (v === null || v === undefined || v === '') return 'none';
		if (Array.isArray(v)) return v.length ? v.join(', ') : 'none';
		if (typeof v === 'object') return 'set';
		if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)) return formatDateTime(v);
		return String(v);
	}

	type Payload = { changes?: Record<string, { from: unknown; to: unknown }>; reason?: string; riskScore?: number; byUserId?: string | null; byApiKeyId?: string | null };
	const payload = (e: AuditEntry) => (e.payload ?? {}) as Payload;
	const actor = (p: Payload) => (p.byApiKeyId ? 'by an API key' : p.byUserId ? 'by a member' : '');
</script>

{#if entries.error}<Notice>{entries.error.message}</Notice>{/if}
{#if entries.items.length}
	<ol>
		{#each entries.items as e (e.id)}
			{@const p = payload(e)}
			<li>
				<div class="head">
					<strong>{TITLE[e.kind] ?? e.kind}</strong>
					<span class="muted">{formatDateTime(e.occurredAt)} {actor(p)}</span>
				</div>
				{#if p.changes}
					<ul class="changes">
						{#each Object.entries(p.changes) as [field, c] (field)}
							<li><span class="field">{FIELD[field] ?? field}</span> <span class="muted">{show(c.from)}</span> → {show(c.to)}</li>
						{/each}
					</ul>
				{:else if p.reason}
					<p class="muted">Reason: {p.reason}</p>
				{:else if p.riskScore !== undefined}
					<p class="muted">Risk score {p.riskScore} / 100</p>
				{/if}
			</li>
		{/each}
	</ol>
{:else if !entries.loading}
	<p class="muted empty">No history yet. Changes made from now on are listed here.</p>
{/if}
<LoadMore hasMore={entries.hasMore} loading={entries.loading} onmore={entries.more} />

<style>
	ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	ol > li { padding: 10px 0; border-bottom: 1px solid var(--border-soft); }
	ol > li:last-child { border-bottom: 0; }
	.head { display: flex; gap: 10px; flex-wrap: wrap; align-items: baseline; font-size: 14px; }
	.head span { font-size: 12px; }
	.changes { margin: 6px 0 0; padding: 0; list-style: none; font-size: 13px; display: flex; flex-direction: column; gap: 2px; overflow-wrap: anywhere; }
	.field { color: var(--ink-soft); font-weight: 500; }
	p { margin: 4px 0 0; font-size: 13px; }
	.empty { margin: 0; }
</style>
