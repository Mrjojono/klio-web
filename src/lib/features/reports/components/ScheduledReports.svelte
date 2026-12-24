<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { listMembers } from '#lib/features/workspace/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { formatDateTime } from '#lib/utils/format.ts';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { browserZone } from '#lib/utils/timeZone.ts';
	import { createReportSchedule, deleteReportSchedule, listReportSchedules, type ReportSchedule } from '../api.ts';

	/** Envoi périodique du rapport affiché (même dossier ou campagne) à des membres du workspace. */
	let { campaignId = '', folderId = '' }: { campaignId?: string; folderId?: string } = $props();

	const canAdmin = $derived(session.role === 'ADMIN' || session.role === 'OWNER');
	const schedules = resource(listReportSchedules);
	const members = resource(async () => (session.role === 'ADMIN' || session.role === 'OWNER' ? await listMembers() : null));
	let frequency = $state<ReportSchedule['frequency']>('WEEKLY');
	let chosen = $state<Record<string, boolean>>({});
	const recipients = $derived((members.data?.items ?? []).filter((m) => chosen[m.userId]).map((m) => m.userId));

	const create = action(async () => {
		await createReportSchedule({ campaignId: campaignId || null, folderId: folderId || null, frequency, timeZone: browserZone(), sendHour: 7, recipientUserIds: recipients });
		chosen = {};
		await schedules.reload();
	});
	const remove = action(async (s: ReportSchedule) => {
		if (!confirm('Stop sending this report?')) return;
		await deleteReportSchedule(s.id);
		await schedules.reload();
	});
	const FREQUENCIES = [
		{ value: 'WEEKLY', label: 'Every Monday (last week)' },
		{ value: 'MONTHLY', label: 'Every 1st of the month (last month)' }
	];
	const scope = (s: ReportSchedule) => (s.campaignId ? `Campaign ${s.scopeName}` : s.folderId ? `Folder ${s.scopeName}` : 'All links');
</script>

<Card title="Send by e-mail">
	{#if schedules.error}
		<Notice>{schedules.error.message}</Notice>
	{:else if schedules.data}
		{#if !schedules.data.emailConfigured}
			<Notice tone="linen" title="E-mail sending is not set up">Schedules are saved, but nothing is sent until the server has SMTP_URL and MAIL_FROM.</Notice>
		{/if}
		{#if schedules.data.items.length}
			<ul>
				{#each schedules.data.items as s (s.id)}
					<li>
						<div>
							<strong>{scope(s)}</strong>, {s.frequency === 'WEEKLY' ? 'weekly' : 'monthly'} to {s.recipients.map((r) => r.name).join(', ') || 'nobody'}
							<span class="muted">Next: {formatDateTime(s.nextRunAt)}{s.lastSentAt ? ` · last sent ${formatDateTime(s.lastSentAt)}` : ''}</span>
							{#if s.lastError}<span class="error">Last attempt failed: {s.lastError}</span>{/if}
						</div>
						{#if canAdmin}<Button variant="ghost" onclick={() => remove.run(s)}>Stop</Button>{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<p class="muted">No scheduled report yet.</p>
		{/if}
		{#if canAdmin && members.data}
			<form onsubmit={(e) => (e.preventDefault(), create.run())}>
				<Select aria-label="Frequency" bind:value={() => frequency, (v) => (frequency = v as ReportSchedule['frequency'])} options={FREQUENCIES} />
				<fieldset>
					<legend>Recipients (members of this workspace)</legend>
					{#each members.data.items as m (m.userId)}
						<Checkbox label="{m.name} ({m.email})" bind:checked={() => chosen[m.userId] ?? false, (v) => (chosen[m.userId] = v)} />
					{/each}
				</fieldset>
				{#if create.error ?? remove.error}<Notice>{(create.error ?? remove.error)?.message}</Notice>{/if}
				<div><Button type="submit" loading={create.pending} disabled={!recipients.length}>Schedule this report</Button></div>
			</form>
		{/if}
	{/if}
</Card>

<style>
	ul { list-style: none; margin: 0 0 12px; padding: 0; font-size: 14px; }
	li { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); }
	li span { display: block; font-size: 12px; }
	.error { color: var(--red); }
	form { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
	fieldset { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
	legend { font-size: 13px; color: var(--muted); margin-bottom: 8px; }
	p { font-size: 14px; }
</style>
