<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { RANGES } from '../api.ts';
	import type { AnalyticsState } from '../filters.ts';

	/** Périodes toutes prêtes, ou deux dates au choix. */
	let { filters, onchange }: { filters: AnalyticsState; onchange: (p: Pick<AnalyticsState, 'days' | 'from' | 'to'>) => void } = $props();

	const today = new Date().toLocaleDateString('sv');
	let choosing = $state(false);
	let from = $state('');
	let to = $state('');
	const custom = $derived(choosing || filters.days === 'custom');
	$effect(() => {
		from = filters.from;
		to = filters.to || today;
	});

	function pick(days: string) {
		choosing = days === 'custom';
		if (!choosing) onchange({ days, from: '', to: '' });
	}
	function submit(e: SubmitEvent) {
		e.preventDefault();
		choosing = false;
		onchange({ days: 'custom', from, to });
	}
</script>

<Select aria-label="Period" bind:value={() => (custom ? 'custom' : filters.days), pick} options={[...RANGES, { value: 'custom', label: 'Custom dates' }]} />
{#if custom}
	<form onsubmit={submit}>
		<input type="date" aria-label="From" required max={to || today} bind:value={from} />
		<span class="muted">to</span>
		<input type="date" aria-label="To" required min={from} max={today} bind:value={to} />
		<Button type="submit" variant="secondary" disabled={!choosing && from === filters.from && to === filters.to}>Apply</Button>
	</form>
{/if}

<style>
	form { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
	input { height: 44px; padding: 0 12px; font: inherit; font-size: 14px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); }
	input:focus-visible { outline: 2px solid var(--teal); outline-offset: 1px; }
</style>
