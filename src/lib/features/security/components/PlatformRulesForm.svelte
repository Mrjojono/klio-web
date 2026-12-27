<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { savePlatformDetection } from '../api.ts';
	import {
		brandsToText,
		confusablesToText,
		humanize,
		listToText,
		textToBrands,
		textToConfusables,
		textToLines,
		textToList,
		toInt
	} from '../detection.ts';
	import type { DetectionRules, PlatformDetectionInput } from '../types.ts';

	/** Règles communes à toute la plateforme (ADR-010) : lecture pour tous, édition par un administrateur de la plateforme. */
	let { rules, onsaved }: { rules: DetectionRules; onsaved: (r: DetectionRules) => void } = $props();

	const editable = $derived(rules.canEditPlatform);
	const numbers = (record: Record<string, number>) =>
		Object.fromEntries(Object.entries(record).map(([k, v]) => [k, String(v)])) as Record<string, string>;
	const initial = () => ({
		brands: brandsToText(rules.platform.brands),
		phishingWords: listToText(rules.platform.phishingWords),
		riskySuffixes: listToText(rules.platform.riskySuffixes),
		shorteners: listToText(rules.platform.shorteners),
		hosting: listToText(rules.platform.networks.hosting),
		mobile: listToText(rules.platform.networks.mobile),
		passwordWords: listToText(rules.platform.passwordWords),
		confusables: confusablesToText(rules.platform.confusables),
		scores: numbers(rules.platform.scores),
		limits: numbers(rules.platform.limits)
	});
	let form = $state(initial());
	let saved = $state(false);
	let errors = $state<string[]>([]);
	$effect(() => {
		form = initial();
	});

	const save = action(savePlatformDetection);

	function readNumbers(record: Record<string, string>, min: number, max: number, problems: string[]) {
		const out: Record<string, number> = {};
		for (const [key, text] of Object.entries(record)) {
			const n = toInt(text);
			if (n === null || Number.isNaN(n) || n < min || n > max) problems.push(`${humanize(key)}: a whole number from ${min} to ${max}`);
			else out[key] = n;
		}
		return out;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		saved = false;
		const brands = textToBrands(form.brands);
		const confusables = textToConfusables(form.confusables);
		const problems = [...brands.errors, ...confusables.errors];
		const scores = readNumbers(form.scores, 0, 100, problems);
		const limits = readNumbers(form.limits, 1, 10_000, problems);
		errors = problems;
		if (problems.length) return;
		if (!confirm('Change the detection rules for every workspace on this Klio?')) return;
		const next = await save.run({
			brands: brands.value,
			phishingWords: textToList(form.phishingWords),
			riskySuffixes: textToList(form.riskySuffixes),
			shorteners: textToList(form.shorteners),
			networks: { hosting: textToLines(form.hosting), mobile: textToLines(form.mobile) },
			passwordWords: textToList(form.passwordWords),
			confusables: confusables.value,
			scores,
			limits
		} as PlatformDetectionInput);
		if (!next) return;
		onsaved(next);
		saved = true;
	}
</script>

<form class="stack" onsubmit={submit}>
	<Card title="Common rules">
		<p class="muted intro">
			Used by every workspace.
			{#if !editable}Only platform administrators change them.{/if}
		</p>
		<div class="grid">
			<TextArea label="Brands" mono rows={10} hint="word: official domains" disabled={!editable} bind:value={form.brands} />
			<TextArea label="Phishing words" mono rows={10} disabled={!editable} bind:value={form.phishingWords} />
			<TextArea label="Risky extensions" mono rows={10} disabled={!editable} bind:value={form.riskySuffixes} />
			<TextArea
				label="Shorteners"
				mono
				rows={8}
				hint="Followed ahead of the click to see where they lead."
				disabled={!editable}
				bind:value={form.shorteners}
			/>
			<TextArea
				label="Hosting networks"
				mono
				rows={8}
				hint="Parts of network names. Clicks from these are counted as automated."
				disabled={!editable}
				bind:value={form.hosting}
			/>
			<TextArea label="Mobile networks" mono rows={8} hint="Parts of network names." disabled={!editable} bind:value={form.mobile} />
		</div>
		<details class="more">
			<summary>Common passwords</summary>
			<TextArea
				label="Common passwords"
				mono
				rows={8}
				hint="Words refused as the base of an account password, even with digits or symbols added. Letters only."
				disabled={!editable}
				bind:value={form.passwordWords}
			/>
		</details>
		<details class="more">
			<summary>Look-alike characters</summary>
			<TextArea
				label="Look-alike characters"
				mono
				rows={8}
				hint="One per line: character = the letter it imitates."
				disabled={!editable}
				bind:value={form.confusables}
			/>
		</details>
	</Card>

	<Card title="Common weights and limits">
		<div class="weights">
			{#each Object.keys(form.scores) as code (code)}
				<label class="weight">
					<span>{humanize(code)}</span>
					<input class="mono" type="number" min="0" max="100" disabled={!editable} bind:value={form.scores[code]} />
				</label>
			{/each}
		</div>
		<h3 class="sub">Limits</h3>
		<div class="weights">
			{#each Object.keys(form.limits) as key (key)}
				<label class="weight">
					<span>{humanize(key)}</span>
					<input class="mono" type="number" min="1" disabled={!editable} bind:value={form.limits[key]} />
				</label>
			{/each}
		</div>
	</Card>

	{#each errors as e (e)}<Notice>{e}</Notice>{/each}
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if editable}
		<div class="actions">
			<Button type="submit" loading={save.pending}>Save common rules</Button>
			{#if saved}<span class="muted">Saved for every workspace. Checks use them within 30 seconds.</span>{/if}
		</div>
	{/if}
</form>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
	.intro { margin: 0 0 12px; font-size: 13px; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
	/* Listes longues : hauteur bornée, défilement dans le champ. */
	.stack :global(textarea) { max-height: 260px; overflow-y: auto; }
	.more { margin-top: 12px; font-size: 13px; }
	.more summary { cursor: pointer; margin-bottom: 8px; }
	.sub { margin: 16px 0 8px; font-size: 13px; font-weight: 600; }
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
	.weight input:disabled { color: var(--muted, inherit); background: transparent; }
	.actions { display: flex; align-items: center; gap: 12px; }
	@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
</style>
