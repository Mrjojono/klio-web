<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { createEndpoint, deleteEndpoint, listEndpoints, testEndpoint, updateEndpoint } from '../api.ts';
	import { WEBHOOK_EVENTS, type SubscribedEvent } from '../events.ts';

	/** Adresses recevant les événements de tous les liens ; réservé aux administrateurs. */
	let { onsent }: { onsent: () => void } = $props();

	const endpoints = resource(listEndpoints);
	// « click.created » n'est pas coché d'office : un appel par clic.
	const initial = () => ({ url: '', events: ['conversion.created', 'link.click_spike', 'link.blocked'] as SubscribedEvent[] });
	let form = $state(initial());
	let secret = $state<string | null>(null);
	let sent = $state(false);

	const add = action(() => createEndpoint({ ...form, enabled: true }));
	const change = action(async (run: () => Promise<unknown>) => {
		await run();
		await endpoints.reload();
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		secret = null;
		const created = await add.run();
		if (!created) return;
		secret = created.secret;
		form = initial();
		await endpoints.reload();
	}

	function toggle(value: SubscribedEvent, checked: boolean) {
		form.events = checked ? [...form.events, value] : form.events.filter((e) => e !== value);
	}

	async function test(id: string) {
		sent = false;
		await change.run(() => testEndpoint(id));
		if (change.error) return;
		sent = true;
		onsent();
	}

	const label = (value: string) => WEBHOOK_EVENTS.find((e) => e.value === value)?.label ?? value;
</script>

<Card title="Workspace webhooks">
	<p class="muted">One address for the events of every link. A link's own webhook keeps working next to these.</p>
	{#if endpoints.error}<Notice>{endpoints.error.message}</Notice>{/if}
	{#if endpoints.data?.items.length}
		<ul>
			{#each endpoints.data.items as e (e.id)}
				<li>
					<div class="what">
						<span class="mono url">{e.url}</span>
						<span class="muted">{e.events.map(label).join(' · ')}</span>
					</div>
					<Badge tone={e.enabled ? 'teal' : 'stone'}>{e.enabled ? 'on' : 'off'}</Badge>
					<div class="acts">
						{#if e.enabled}<Button variant="secondary" onclick={() => test(e.id)}>Send test</Button>{/if}
						<Button variant="ghost" onclick={() => change.run(() => updateEndpoint(e.id, { enabled: !e.enabled }))}>{e.enabled ? 'Turn off' : 'Turn on'}</Button>
						<Button variant="ghost" onclick={() => confirm('Delete this webhook and its delivery history?') && change.run(() => deleteEndpoint(e.id))}>Delete</Button>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
	{#if change.error}<Notice>{change.error.message}</Notice>{/if}
	{#if sent}<Notice tone="teal">Test event queued. It appears in the deliveries below.</Notice>{/if}
	{#if secret}
		<Notice tone="teal" title="Signing secret, shown only once"><span class="mono url">{secret}</span></Notice>
	{/if}

	<form onsubmit={submit}>
		<TextField label="Endpoint URL" type="url" required placeholder="https://example.com/hooks/klio" bind:value={form.url} />
		<fieldset>
			<legend>Events</legend>
			{#each WEBHOOK_EVENTS as e (e.value)}
				<Checkbox label={e.label} hint={'hint' in e ? e.hint : undefined} bind:checked={() => form.events.includes(e.value), (v) => toggle(e.value, v)} />
			{/each}
		</fieldset>
		{#if add.error}<Notice>{add.error.message}</Notice>{/if}
		<div><Button type="submit" loading={add.pending} disabled={!form.events.length}>Add webhook</Button></div>
	</form>
</Card>

<style>
	p { margin: 0 0 14px; font-size: 13px; }
	ul { list-style: none; margin: 0 0 16px; padding: 0; }
	li { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border-soft); }
	.what { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
	.url { overflow-wrap: anywhere; }
	.acts { display: flex; flex-wrap: wrap; gap: 6px; }
	form { display: flex; flex-direction: column; gap: 14px; margin-top: 16px; }
	fieldset { border: 0; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
	legend { font-size: 13px; font-weight: 600; margin-bottom: 8px; }
</style>
