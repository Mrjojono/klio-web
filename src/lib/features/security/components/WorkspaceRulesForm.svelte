<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { saveWorkspaceDetection } from '../api.ts';
	import { brandsToText, humanize, listToText, textToBrands, textToList, toInt } from '../detection.ts';
	import type { DetectionRules } from '../types.ts';

	/** Ajouts du workspace aux règles communes : marques, mots, extensions, poids (ADR-010). */
	let { rules, editable, onsaved }: { rules: DetectionRules; editable: boolean; onsaved: (r: DetectionRules) => void } = $props();

	const codes = $derived(Object.keys(rules.platform.scores));
	const initial = () => ({
		brands: brandsToText(rules.workspace.brands),
		phishingWords: listToText(rules.workspace.phishingWords),
		riskySuffixes: listToText(rules.workspace.riskySuffixes),
		scores: Object.fromEntries(
			Object.keys(rules.platform.scores).map((c) => [c, rules.workspace.scores[c] === undefined ? '' : String(rules.workspace.scores[c])])
		) as Record<string, string>
	});
	let form = $state(initial());
	let saved = $state(false);
	let errors = $state<string[]>([]);
	$effect(() => {
		form = initial();
	});

	const save = action(saveWorkspaceDetection);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saved = false;
		const brands = textToBrands(form.brands);
		const scores: Record<string, number> = {};
		const problems = [...brands.errors];
		for (const [code, text] of Object.entries(form.scores)) {
			const n = toInt(text);
			if (n === null) continue;
			if (Number.isNaN(n) || n < 0 || n > 100) problems.push(`${humanize(code)}: a whole number from 0 to 100`);
			else scores[code] = n;
		}
		errors = problems;
		if (problems.length) return;
		const next = await save.run({
			brands: brands.value,
			phishingWords: textToList(form.phishingWords),
			riskySuffixes: textToList(form.riskySuffixes),
			scores
		});
		if (!next) return;
		onsaved(next);
		saved = true;
	}
</script>

<form class="stack" onsubmit={submit}>
	<Card title="This workspace">
		<p class="muted intro">Added to the common rules below, for this workspace only. The common rules stay as they are.</p>
		<div class="grid">
			<TextArea
				label="Brands to watch"
				mono
				rows={6}
				placeholder="acmebank: acmebank.com, acme.bank"
				hint="One per line: the word to look for, then the official domains. acmebank-login.example gets flagged; acmebank.com does not."
				disabled={!editable}
				bind:value={form.brands}
			/>
			<TextArea
				label="Phishing words"
				mono
				rows={6}
				placeholder="invoice"
				hint="Words in an address that suggest a lure. One per line."
				disabled={!editable}
				bind:value={form.phishingWords}
			/>
			<TextArea
				label="Risky extensions"
				mono
				rows={6}
				placeholder="example"
				hint="Domain extensions you rarely trust, without the dot."
				disabled={!editable}
				bind:value={form.riskySuffixes}
			/>
		</div>
	</Card>

	<Card title="Weights for this workspace">
		<p class="muted intro">Leave a field empty to use the common weight. A link's score adds up its signals, up to 100.</p>
		<div class="weights">
			{#each codes as code (code)}
				<label class="weight">
					<span>{humanize(code)}</span>
					<input
						class="mono"
						type="number"
						min="0"
						max="100"
						placeholder={String(rules.platform.scores[code])}
						aria-label="{humanize(code)} weight, common value {rules.platform.scores[code]}"
						disabled={!editable}
						bind:value={form.scores[code]}
					/>
				</label>
			{/each}
		</div>
	</Card>

	{#each errors as e (e)}<Notice>{e}</Notice>{/each}
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if editable}
		<div class="actions">
			<Button type="submit" loading={save.pending}>Save workspace rules</Button>
			{#if saved}<span class="muted">Saved. New checks use them within 30 seconds.</span>{/if}
		</div>
	{:else}
		<Notice tone="linen">Only admins and owners change this workspace's rules.</Notice>
	{/if}
</form>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
	.intro { margin: 0 0 12px; font-size: 13px; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
	.weights { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px 16px; }
	.weight { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; }
	.weight input {
		width: 72px;
		height: 32px;
		padding: 0 8px;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		text-align: right;
	}
	.weight input:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; }
	.actions { display: flex; align-items: center; gap: 12px; }
	@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
