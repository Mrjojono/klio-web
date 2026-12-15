<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { formatDate } from '#lib/utils/format.ts';
	import { ROLES } from '../roles.ts';
	import type { Invitation } from '../types.ts';

	let { invitations, onrevoke }: { invitations: Invitation[]; onrevoke: (i: Invitation) => void } = $props();
</script>

<table class="table">
	<thead><tr><th>E-mail</th><th>Role</th><th>Expires</th><th></th></tr></thead>
	<tbody>
		{#each invitations as i (i.id)}
			<tr>
				<td>{i.email}</td>
				<td><Badge tone={ROLES[i.role].tone}>{ROLES[i.role].label}</Badge></td>
				<td class="muted">{formatDate(i.expiresAt)}</td>
				<td class="end"><Button size="sm" variant="ghost" onclick={() => onrevoke(i)}>Revoke</Button></td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.end { text-align: right; }
</style>
