<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatRelative } from '#lib/utils/format.ts';
	import { paged } from '#lib/utils/paged.svelte.ts';
	import { listDeliveries, redeliver, removeWebhook, setWebhook, testWebhook } from '../api.ts';
	import type { Link } from '../types.ts';

	let { link, onchange }: { link: Link; onchange: (link: Link) => void } = $props();

	let url = $state('');
	let secret = $state<string | null>(null);
	const deliveries = paged((cursor) => (link.webhookConfigured ? listDeliveries(link.code, cursor) : Promise.resolve({ items: [], nextCursor: null })));

	const save = action(async () => {
		const updated = await setWebhook(link.code, url);
		secret = updated.webhookSecret ?? null;
		url = '';
		onchange(updated);
	});
	const test = action(async () => {
		await testWebhook(link.code);
		setTimeout(deliveries.reload, 1500);
	});
	const remove = action(async () => {
		if (!confirm('Stop sending events to this webhook?')) return;
		await removeWebhook(link.code);
		secret = null;
		onchange({ ...link, webhookConfigured: false, webhookUrl: null });
	});
	const retry = action(async (id: string) => {
		await redeliver(link.code, id);
		setTimeout(deliveries.reload, 1500);
	});
	const error = $derived(save.error ?? test.error ?? remove.error ?? retry.error);
	const TONE = { DELIVERED: 'teal', FAILED: 'red', PENDING: 'stone' } as const;

	function submit(e: SubmitEvent) {
		e.preventDefault();
		save.run();
	}
</script>

{#if secret}
	<Notice tone="teal" title="Signing secret, shown once">
		<span class="mono secret">{secret}</span>
		<span>Store it now: it verifies the <span class="mono">webhook-signature</span> header.</span>
	</Notice>
{/if}

{#if link.webhookConfigured}
	<p class="url"><span class="mono ellipsis">{link.webhookUrl}</span></p>
	{#if session.canEdit}
	<div class="actions">
		<Button variant="secondary" loading={test.pending} onclick={() => test.run()}>Send test event</Button>
		<Button variant="ghost" loading={remove.pending} onclick={() => remove.run()}>Remove</Button>
	</div>
	{/if}
	{#if deliveries.items.length}
		<ul>
			{#each deliveries.items as d (d.id)}
				<li>
					<Badge tone={TONE[d.status]}>{d.status.toLowerCase()}</Badge>
					<span class="mono">{d.event}</span>
					<span class="muted">{d.lastStatusCode ?? ''} · {formatRelative(d.createdAt)}</span>
					{#if d.status === 'FAILED' && session.canEdit}<button class="link" onclick={() => retry.run(d.id)}>Retry</button>{/if}
				</li>
			{/each}
		</ul>
	{:else if !deliveries.loading}
		<p class="muted">No deliveries yet.</p>
	{/if}
{:else}
	<form onsubmit={submit}>
		<TextField label="Endpoint URL" type="url" required placeholder="https://example.com/hooks/klio" bind:value={url} />
		<p class="muted">Klio sends click.created, link.blocked, link.click_spike and conversion.created events, signed with a secret.</p>
		<div><Button type="submit" loading={save.pending}>Add webhook</Button></div>
	</form>
{/if}
{#if error}<Notice>{error.message}</Notice>{/if}

<style>
	form, ul { display: flex; flex-direction: column; gap: 12px; }
	ul { list-style: none; margin: 16px 0 0; padding: 0; gap: 8px; }
	li { display: flex; align-items: center; gap: 10px; font-size: 13px; }
	p { margin: 0; font-size: 13px; }
	.url { margin-bottom: 12px; font-size: 13px; }
	.actions { display: flex; gap: 8px; }
	.secret { display: block; margin: 4px 0; word-break: break-all; }
	.link { margin-left: auto; border: 0; background: none; color: var(--teal-ink); font: inherit; cursor: pointer; text-decoration: underline; }
</style>
