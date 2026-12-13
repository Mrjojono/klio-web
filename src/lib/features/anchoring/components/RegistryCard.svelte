<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { shortHash } from '#lib/utils/format.ts';
	import type { Registry } from '../types.ts';

	let { registry }: { registry: Registry | null } = $props();
</script>

{#if registry}
	<dl>
		<dt>Network</dt><dd>Chain {registry.chainId}</dd>
		<dt>Contract</dt><dd class="mono">{shortHash(registry.contractAddress, 6)}</dd>
		<dt>Owner</dt><dd class="mono">{shortHash(registry.owner, 6)}</dd>
		<dt>Anchoring key</dt>
		<dd><span class="mono">{shortHash(registry.anchorer, 6)}</span> <Badge tone={registry.anchorerEnabled ? 'teal' : 'red'}>{registry.anchorerEnabled ? 'Authorized' : 'Revoked'}</Badge></dd>
		<dt>Watched up to</dt><dd>{registry.watchedUpToBlock ? `block ${registry.watchedUpToBlock}` : 'Not yet'}</dd>
	</dl>
	{#if registry.ownerIsHotKey}
		<Notice tone="linen" title="Owner and anchoring key are the same">
			The server key can also administer the contract. Move ownership to a multisig in production.
		</Notice>
	{/if}
	{#if registry.pendingOwner}
		<Notice tone="linen">Ownership transfer pending to <span class="mono">{shortHash(registry.pendingOwner, 6)}</span>.</Notice>
	{/if}
{:else}
	<p class="muted">
		No contract configured: Merkle roots are computed and timestamped in the database only. Set
		<span class="mono">KLIO_REGISTRY_ADDRESS</span> to publish them on-chain.
	</p>
{/if}

<style>
	dl { display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; margin: 0 0 12px; font-size: 13px; }
	dt { color: var(--muted); }
	dd { margin: 0; display: flex; align-items: center; gap: 8px; }
	p { margin: 0; font-size: 13px; }
</style>
