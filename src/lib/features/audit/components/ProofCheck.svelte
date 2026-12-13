<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { getAuditProof } from '../api.ts';
	import type { AuditProof } from '../types.ts';

	/** Vérifie une entrée : contenu intact, preuve Merkle valide et, si publié, présence on-chain. */
	let { id }: { id: string } = $props();
	let proof = $state<AuditProof | null>(null);
	const check = action(async () => (proof = await getAuditProof(id)));
	const intact = $derived(proof ? proof.payloadIntact && proof.entryIntact && proof.validProof && (proof.onChain?.verified ?? true) : false);
	const detail = $derived(
		proof ? `content ${proof.payloadIntact && proof.entryIntact ? 'intact' : 'ALTERED'} · proof ${proof.validProof ? 'valid' : 'INVALID'} · ${proof.onChain ? (proof.onChain.verified ? 'verified on-chain' : 'NOT on-chain') : 'database only'}` : ''
	);
</script>

{#if proof}
	<span title={detail}><Badge tone={intact ? 'teal' : 'red'}>{intact ? 'Verified' : 'Tampered'}</Badge></span>
{:else}
	<button onclick={() => check.run()} disabled={check.pending} title={check.error?.message}>{check.pending ? 'Checking…' : check.error ? 'Retry' : 'Verify'}</button>
{/if}

<style>
	button { border: 0; background: none; padding: 0; color: var(--teal-ink); font: inherit; font-size: 13px; text-decoration: underline; cursor: pointer; }
</style>
