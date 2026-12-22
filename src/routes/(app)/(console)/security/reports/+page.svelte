<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { listAbuseReports, resolveAbuseReport } from '#lib/features/security/api.ts';
	import ReportsTable from '#lib/features/security/components/ReportsTable.svelte';
	import type { AbuseReport } from '#lib/features/security/types.ts';
	import Card from '#lib/ui/Card.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import LoadMore from '#lib/ui/LoadMore.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';

	let status = $state('OPEN');
	const reports = paged((cursor) => listAbuseReports({ cursor, ...(status ? { status: status as AbuseReport['status'] } : {}) }));
	let busy = $state<string | null>(null);

	const resolve = action(async (report: AbuseReport, how: 'dismiss' | 'block') => {
		if (how === 'block' && !confirm('Block this link for everyone? Visitors will see a warning page.')) return;
		busy = report.id;
		try {
			await resolveAbuseReport(report.id, how);
			reports.reload();
		} finally {
			busy = null;
		}
	});
	const STATUSES = [
		{ value: 'OPEN', label: 'Open' },
		{ value: 'DISMISSED', label: 'Dismissed' },
		{ value: 'ACTIONED', label: 'Link blocked' },
		{ value: '', label: 'All reports' }
	];
</script>

<PageHeader title="Abuse reports" subtitle="Visitors can report a short link used for phishing or malware. Review each report here." />

<div><Select aria-label="Status" bind:value={status} options={STATUSES} /></div>

{#if reports.error}<Notice>{reports.error.message}</Notice>{/if}
{#if resolve.error}<Notice>{resolve.error.message}</Notice>{/if}

{#if !reports.error || reports.items.length}
	<Card padded={false}>
		{#if reports.items.length}
			<ReportsTable reports={reports.items} {busy} onresolve={session.canEdit ? (r, how) => resolve.run(r, how) : undefined} />
		{:else if !reports.loading}
			<Empty title={status === 'OPEN' ? 'No open reports' : 'No reports'} />
		{/if}
		<LoadMore hasMore={reports.hasMore} loading={reports.loading} onmore={reports.more} />
	</Card>
{/if}
