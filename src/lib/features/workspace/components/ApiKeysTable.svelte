<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { formatDate } from '#lib/utils/format.ts';
	import { ROLES } from '../roles.ts';
	import type { ApiKey } from '../types.ts';

	let { keys, onrevoke }: { keys: ApiKey[]; onrevoke: (k: ApiKey) => void } = $props();
	const expired = (k: ApiKey) => k.expiresAt != null && new Date(k.expiresAt) <= new Date();
</script>

<table class="table">
	<thead><tr><th>Name</th><th>Key</th><th>Role</th><th>Last used</th><th>Status</th><th></th></tr></thead>
	<tbody>
		{#each keys as k (k.id)}
			<tr>
				<td>{k.name}</td>
				<td class="mono muted">{k.prefix}…</td>
				<td><Badge tone={ROLES[k.role].tone}>{ROLES[k.role].label}</Badge></td>
				<td class="muted">{k.lastUsedAt ? formatDate(k.lastUsedAt) : 'Never'}</td>
				<td>
					{#if k.revokedAt}<Badge tone="red">Revoked</Badge>
					{:else if expired(k)}<Badge tone="stone">Expired</Badge>
					{:else}<Badge tone="teal">Active{k.expiresAt ? ` until ${formatDate(k.expiresAt)}` : ''}</Badge>{/if}
				</td>
				<td class="end">{#if !k.revokedAt}<Button size="sm" variant="ghost" onclick={() => onrevoke(k)}>Revoke</Button>{/if}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.end { text-align: right; }
</style>
