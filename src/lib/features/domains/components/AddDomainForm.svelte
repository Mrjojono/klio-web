<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { addDomain } from '../api.ts';
	import type { Domain } from '../types.ts';

	let { onadded }: { onadded: (d: Domain) => void } = $props();

	let hostname = $state('');
	let root = $state('');
	const add = action(() => addDomain(hostname.trim(), root.trim() || null));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const d = await add.run();
		if (!d) return;
		hostname = '';
		root = '';
		onadded(d);
	}
</script>

<form onsubmit={submit}>
	<div class="grid">
		<TextField label="Domain" placeholder="go.example.com" hint="A subdomain you control, used only for short links." required bind:value={hostname} />
		<TextField label="Root redirect" type="url" placeholder="https://example.com" hint="Optional: where go.example.com/ sends visitors." bind:value={root} />
	</div>
	{#if add.error}<Notice>{add.error.message}</Notice>{/if}
	<div><Button type="submit" loading={add.pending}>Add domain</Button></div>
</form>

<style>
	form { display: flex; flex-direction: column; gap: 12px; }
	.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
	@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
