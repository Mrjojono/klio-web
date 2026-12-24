<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { getWebhookAlerts, saveWebhookAlerts } from '../api.ts';

	const editable = $derived(session.role === 'ADMIN' || session.role === 'OWNER');
	const settings = resource(getWebhookAlerts);
	let form = $state({ enabled: true, threshold: '5', emailAdmins: true });
	let saved = $state(false);
	$effect(() => {
		if (settings.data) form = { ...settings.data, threshold: String(settings.data.threshold) };
	});
	const save = action(() => saveWebhookAlerts({ ...form, threshold: Number(form.threshold) }));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saved = false;
		if (await save.run()) saved = true;
	}
</script>

<Card title="Alerts">
	{#if settings.error}
		<Notice>{settings.error.message}</Notice>
	{:else if settings.data}
		<form onsubmit={submit}>
			<Checkbox label="Alert when a webhook keeps failing" hint="Klio never turns a webhook off." disabled={!editable} bind:checked={form.enabled} />
			<div class="short"><TextField label="Failures in a row" type="number" min="1" max="50" required disabled={!editable} bind:value={form.threshold} /></div>
			<Checkbox label="E-mail owners and admins" hint="Needs e-mail sending on the server." disabled={!editable} bind:checked={form.emailAdmins} />
			{#if save.error}<Notice>{save.error.message}</Notice>{/if}
			{#if editable}
				<div class="actions"><Button type="submit" loading={save.pending}>Save alerts</Button>{#if saved}<span class="muted">Saved.</span>{/if}</div>
			{:else}
				<p class="muted">Only admins change these settings.</p>
			{/if}
		</form>
	{/if}
</Card>

<style>
	form { display: flex; flex-direction: column; gap: 14px; }
	.short { max-width: 220px; }
	.actions { display: flex; align-items: center; gap: 12px; }
	p { margin: 0; font-size: 13px; }
</style>
