<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { createCampaign } from '../api.ts';
	import type { Campaign } from '../types.ts';

	let { oncreated }: { oncreated: (campaign: Campaign) => void } = $props();

	const TEMPLATE = `<p>Hello {{firstName}},</p>
<p>A parcel is waiting for you. Please confirm your delivery details:</p>
<p><a href="{{link}}">Track my parcel</a></p>
{{trackingPixel}}`;

	let form = $state({
		name: '', subject: '', fromName: '', fromEmail: '', html: TEMPLATE, trainingUrl: '',
		anonymized: true, authorizedBy: '', employeesInformedAt: ''
	});

	const create = action(async () => {
		const { trainingUrl, employeesInformedAt, ...rest } = form;
		oncreated(
			await createCampaign({
				...rest,
				employeesInformedAt: new Date(employeesInformedAt).toISOString(),
				...(trainingUrl ? { trainingUrl } : {})
			})
		);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		create.run();
	}
</script>

<form onsubmit={submit}>
	<fieldset>
		<legend>Exercise</legend>
		<TextField label="Name" required placeholder="Parcel delivery, Q1" bind:value={form.name} />
		<div class="row">
			<TextField label="Sender name" required placeholder="Delivery service" bind:value={form.fromName} />
			<TextField label="Sender e-mail" type="email" required placeholder="notice@example.com" bind:value={form.fromEmail} />
		</div>
		<TextField label="Subject" required bind:value={form.subject} />
		<TextArea label="E-mail (HTML)" mono rows={8} required hint={'Variables: {{firstName}} {{email}} {{department}} {{link}} {{trackingPixel}}'} bind:value={form.html} />
		<TextField label="Training page" type="url" hint="Optional. Otherwise Klio shows its built-in training page." bind:value={form.trainingUrl} />
	</fieldset>
	<fieldset>
		<legend>Consent</legend>
		<TextField label="Authorized by" required placeholder="CISO, management" bind:value={form.authorizedBy} />
		<TextField label="Employees informed on" type="date" required hint="Date staff were told that exercises take place." bind:value={form.employeesInformedAt} />
		<Checkbox label="Aggregated results only" hint="Recommended. Individual results stay hidden, even to admins." bind:checked={form.anonymized} />
	</fieldset>
	<Notice tone="teal">The link leads to a training page. Klio never collects passwords or form data.</Notice>
	{#if create.error}<Notice>{create.error.message}</Notice>{/if}
	<div><Button type="submit" loading={create.pending}>Create draft</Button></div>
</form>

<style>
	form, fieldset { display: flex; flex-direction: column; gap: 16px; }
	fieldset { margin: 0; padding: 0; border: 0; }
	legend { margin-bottom: 14px; padding: 0; font-weight: 600; font-size: 15px; }
	.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
</style>
