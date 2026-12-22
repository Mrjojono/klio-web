<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { DEVICES, OSES, type RuleDraft } from '../routing.ts';

	let { rule = $bindable(), index, onremove }: { rule: RuleDraft; index: number; onremove?: () => void } = $props();

	function toggle(list: string[], value: string, on: boolean) {
		return on ? [...new Set([...list, value])] : list.filter((v) => v !== value);
	}
</script>

<fieldset>
	<div class="head">
		<legend>Rule {index + 1}</legend>
		{#if onremove}<Button variant="ghost" size="sm" type="button" onclick={onremove} aria-label="Remove rule {index + 1}"><Icon name="trash" size={14} /> Remove</Button>{/if}
	</div>
	<div class="grid">
		<TextField label="Send to" id="rule-{index}-url" type="url" placeholder="https://…" bind:value={rule.url} />
		<TextField label="Countries" id="rule-{index}-countries" placeholder="GH, TG, CI" hint="Two-letter codes, separated by commas." bind:value={rule.countries} />
	</div>
	<div class="conds">
		<div class="group">
			<span class="label">Devices</span>
			{#each DEVICES as d (d)}
				<Checkbox id="rule-{index}-dev-{d}" label={d} checked={rule.devices.includes(d)} onchange={(on) => (rule.devices = toggle(rule.devices, d, on))} />
			{/each}
		</div>
		<div class="group">
			<span class="label">Operating systems</span>
			{#each OSES as o (o.value)}
				<Checkbox id="rule-{index}-os-{o.value}" label={o.label} checked={rule.os.includes(o.value)} onchange={(on) => (rule.os = toggle(rule.os, o.value, on))} />
			{/each}
		</div>
	</div>
</fieldset>

<style>
	fieldset { margin: 0; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); display: flex; flex-direction: column; gap: 14px; }
	.head { display: flex; justify-content: space-between; align-items: center; }
	legend { float: left; padding: 0; font-weight: 600; }
	.grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px 20px; align-items: start; }
	.conds { display: flex; flex-wrap: wrap; gap: 12px 40px; }
	.group { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
	.label { font-size: 13px; font-weight: 500; color: var(--muted); }
	@media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
</style>
