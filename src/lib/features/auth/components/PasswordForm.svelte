<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { changePassword } from '../api.ts';

	let current = $state('');
	let next = $state('');
	let done = $state(false);
	const save = action(() => changePassword(current, next));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		done = false;
		if (await save.run()) {
			done = true;
			current = next = '';
		}
	}
</script>

<Card title="Password">
	<form class="form" onsubmit={submit}>
		<div class="grid">
			<TextField label="Current password" type="password" autocomplete="current-password" required bind:value={current} />
			<TextField label="New password" type="password" autocomplete="new-password" minlength={10} hint="At least 10 characters, not a common word with digits added. Your other sessions are signed out." required bind:value={next} />
		</div>
		{#if save.error}<Notice>{save.error.status === 401 ? 'The current password is wrong.' : save.error.message}</Notice>{/if}
		{#if done}<Notice tone="teal">Password changed.</Notice>{/if}
		<div><Button type="submit" loading={save.pending}>Change password</Button></div>
	</form>
</Card>

<style>
	.form { display: flex; flex-direction: column; gap: 12px; }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
	@media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
</style>
