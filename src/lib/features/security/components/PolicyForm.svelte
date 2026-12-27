<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { saveSecurityPolicy } from '../api.ts';
	import type { SecurityPolicy } from '../types.ts';
	import { MODE, MODES } from '../verdict.ts';

	/** Politique du workspace : niveau de protection et listes de domaines (ADR-007). */
	let { policy, editable, onsaved }: { policy: SecurityPolicy; editable: boolean; onsaved: (p: SecurityPolicy) => void } =
		$props();

	const lines = (list: string[]) => list.join('\n');
	const parse = (text: string) =>
		text
			.split(/[\s,]+/)
			.map((d) => d.trim())
			.filter(Boolean);

	// Copie locale, réinitialisée quand la politique enregistrée change.
	const initial = () => ({
		mode: policy.mode,
		protectedDomains: lines(policy.protectedDomains),
		allowlist: lines(policy.allowlist),
		blocklist: lines(policy.blocklist)
	});
	let form = $state(initial());
	let saved = $state(false);
	$effect(() => {
		form = initial();
	});

	const lowering = $derived(MODES.indexOf(form.mode) < MODES.indexOf(policy.mode));
	const save = action(() =>
		saveSecurityPolicy({
			mode: form.mode,
			protectedDomains: parse(form.protectedDomains),
			allowlist: parse(form.allowlist),
			blocklist: parse(form.blocklist)
		})
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (lowering && !confirm(`Lower protection to "${MODE[form.mode].label}" for every link in this workspace?`)) return;
		const next = await save.run();
		if (!next) return;
		onsaved(next);
		saved = true;
	}
</script>

<form class="stack" onsubmit={submit}>
	<Card title="Protection level">
		<div class="modes" role="radiogroup" aria-label="Protection level">
			{#each MODES as m (m)}
				<label class="mode" class:on={form.mode === m}>
					<input type="radio" name="mode" value={m} bind:group={form.mode} disabled={!editable} onchange={() => (saved = false)} />
					<span class="head"><Badge tone={MODE[m].tone}>{MODE[m].label}</Badge></span>
					<span class="muted">{MODE[m].help}</span>
				</label>
			{/each}
		</div>
		<p class="muted note">
			{#if policy.inherited}
				No policy saved yet: this workspace follows the server default ({MODE[policy.serverDefault].label}).
			{:else}
				A single link can still use its own level, set in its settings.
			{/if}
		</p>
	</Card>

	<Card title="Domains">
		<div class="grid">
			<TextArea
				label="Your domains"
				mono
				rows={6}
				hint="Sites look-alikes would imitate: acme.com flags acrne.com or acme-login.com."
				disabled={!editable}
				bind:value={form.protectedDomains}
			/>
			<TextArea
				label="Trusted domains"
				mono
				rows={6}
				hint="Heuristics are skipped. Threat-feed matches still block."
				disabled={!editable}
				bind:value={form.allowlist}
			/>
			<TextArea
				label="Blocked domains"
				mono
				rows={6}
				hint="Always blocked in this workspace, subdomains included."
				disabled={!editable}
				bind:value={form.blocklist}
			/>
		</div>
		<p class="muted note">One domain per line. Subdomains are covered.</p>
	</Card>

	{#if save.error}<Notice>{save.error.message}</Notice>{/if}
	{#if editable}
		<div class="actions">
			<Button type="submit" loading={save.pending}>Save policy</Button>
			{#if saved}<span class="muted">Saved. Clicks use it within 30 seconds.</span>{/if}
		</div>
	{:else}
		<Notice tone="linen">Only admins and owners change the protection policy.</Notice>
	{/if}
</form>

<style>
	.stack { display: flex; flex-direction: column; gap: 16px; }
	.modes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
	.mode {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		cursor: pointer;
		font-size: 13px;
		line-height: 1.45;
	}
	.mode.on { border-color: var(--teal); box-shadow: 0 0 0 1px var(--teal); background: var(--teal-tint); }
	.mode input { position: absolute; opacity: 0; pointer-events: none; }
	.mode:has(input:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }
	.mode:has(input:disabled) { cursor: default; }
	.mode.on .muted { color: var(--ink-soft); }
	.head { display: flex; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
	.note { margin: 12px 0 0; font-size: 13px; }
	.actions { display: flex; align-items: center; gap: 12px; }
	@media (max-width: 960px) { .modes { grid-template-columns: repeat(2, 1fr); } }
	@media (max-width: 760px) { .modes, .grid { grid-template-columns: 1fr; } }
</style>
