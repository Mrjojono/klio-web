<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { addTargets } from '../api.ts';
	import { parseTargets } from '../targets.ts';

	let { campaignId, onadded }: { campaignId: string; onadded: (added: number) => void } = $props();
	let text = $state('');
	const parsed = $derived(parseTargets(text));

	const add = action(async () => {
		const { added } = await addTargets(campaignId, parsed.targets);
		text = '';
		onadded(added);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		add.run();
	}
</script>

<form onsubmit={submit}>
	<TextArea label="Recipients" mono rows={6} placeholder={'alice@example.com, Alice, Finance\nbob@example.com, Bob, Sales'} hint="One per line: e-mail, first name, department (the last two are optional). A CSV export works." bind:value={text} />
	{#if parsed.rejected.length}
		<Notice tone="linen" title="{parsed.rejected.length} line(s) ignored">{parsed.rejected.slice(0, 3).join(' · ')}</Notice>
	{/if}
	{#if add.error}<Notice>{add.error.message}</Notice>{/if}
	<div><Button type="submit" variant="secondary" disabled={!parsed.targets.length} loading={add.pending}>Add {parsed.targets.length || ''} recipient{parsed.targets.length === 1 ? '' : 's'}</Button></div>
</form>

<style>
	form { display: flex; flex-direction: column; gap: 12px; }
</style>
