<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { updateLink } from '../api.ts';
	import { fromDraft, toDraft, validate } from '../routing.ts';
	import type { Link } from '../types.ts';
	import RoutingRule from './RoutingRule.svelte';

	let { link, onsaved }: { link: Link; onsaved: (link: Link) => void } = $props();

	// Copie éditable, réinitialisée par l'effet quand le lien change.
	let draft = $state(toDraft(null));
	let invalid = $state<string | null>(null);
	let saved = $state(false);
	$effect(() => {
		draft = toDraft(link.routing);
	});

	const totalWeight = $derived(draft.variants.reduce((s, v) => s + (Number(v.weight) || 0), 0));
	const share = (w: string) => (totalWeight ? Math.round(((Number(w) || 0) / totalWeight) * 100) : 0);

	const save = action(async () => {
		onsaved(await updateLink(link.code, { routing: fromDraft(draft) }));
		saved = true;
		setTimeout(() => (saved = false), 2000);
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		invalid = validate(draft);
		if (!invalid) save.run();
	}
</script>

<form onsubmit={submit}>
	<fieldset disabled={!session.canEdit}>
	<section>
		<div class="intro">
			<h3>Rules</h3>
			<p class="muted">Send visitors to another page by country, device or system. The first matching rule wins.</p>
		</div>
		{#each draft.rules as _, i (i)}
			<RoutingRule bind:rule={draft.rules[i]!} index={i} onremove={session.canEdit ? () => draft.rules.splice(i, 1) : undefined} />
		{/each}
		{#if session.canEdit}
		<div>
			<Button variant="secondary" size="sm" type="button" onclick={() => draft.rules.push({ url: '', countries: '', devices: [], os: [] })}>
				<Icon name="plus" size={14} /> Add rule
			</Button>
		</div>
		{/if}
	</section>

	<section>
		<div class="intro">
			<h3>A/B test</h3>
			<p class="muted">Split the other visitors between several pages. Clicks are counted per variant.</p>
		</div>
		{#each draft.variants as v, i (i)}
			<div class="variant">
				<span class="letter">{String.fromCharCode(65 + i)}</span>
				<TextField label="Variant {String.fromCharCode(65 + i)} URL" id="variant-{i}-url" type="url" placeholder="https://…" bind:value={v.url} />
				<TextField label="Weight" id="variant-{i}-weight" type="number" min="1" max="100" hint="{share(v.weight)}% of visitors" bind:value={v.weight} />
				{#if session.canEdit}<Button variant="ghost" size="sm" type="button" onclick={() => draft.variants.splice(i, 1)} aria-label="Remove variant {String.fromCharCode(65 + i)}"><Icon name="trash" size={14} /></Button>{/if}
			</div>
		{/each}
		{#if session.canEdit}
		<div>
			<Button
				variant="secondary"
				size="sm"
				type="button"
				disabled={draft.variants.length >= 10}
				onclick={() => {
					if (!draft.variants.length) draft.variants.push({ url: link.targetUrl, weight: '50' });
					draft.variants.push({ url: '', weight: '50' });
				}}
			>
				<Icon name="plus" size={14} /> Add variant
			</Button>
		</div>
		{/if}
	</section>

	</fieldset>
	{#if invalid}<Notice title="Check the routing">{invalid}</Notice>{/if}
	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if session.canEdit}<div><Button type="submit" loading={save.pending}>{saved ? 'Saved' : 'Save routing'}</Button></div>{/if}
</form>

<style>
	fieldset { display: contents; }
	form { display: flex; flex-direction: column; gap: 24px; }
	section { display: flex; flex-direction: column; gap: 12px; }
	h3 { margin: 0; font-size: 15px; font-weight: 600; }
	.intro p { margin: 2px 0 0; font-size: 13px; }
	.variant { display: grid; grid-template-columns: 28px 1fr 160px auto; gap: 16px; align-items: start; }
	.letter { margin-top: 34px; font-weight: 600; color: var(--muted); }
	.variant > :global(:last-child) { margin-top: 30px; }
	@media (max-width: 720px) { .variant { grid-template-columns: 1fr; } .letter, .variant > :global(:last-child) { margin-top: 0; } }
</style>
