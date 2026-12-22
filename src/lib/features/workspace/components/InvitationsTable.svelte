<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { formatDate } from '#lib/utils/format.ts';
	import { atLeast, ROLES } from '../roles.ts';
	import type { Invitation } from '../types.ts';

	let { invitations, onresend, onrevoke, busy }: {
		invitations: Invitation[];
		onresend: (i: Invitation) => void;
		onrevoke: (i: Invitation) => void;
		busy: boolean;
	} = $props();
	// Une invitation d'owner ne se renvoie que par un owner (règle du backend).
	const canResend = (i: Invitation) => atLeast(session.role, i.role);
	const expired = (i: Invitation) => new Date(i.expiresAt) < new Date();
</script>

<table class="table">
	<thead><tr><th>E-mail</th><th>Role</th><th>Expires</th><th></th></tr></thead>
	<tbody>
		{#each invitations as i (i.id)}
			<tr>
				<td>{i.email}</td>
				<td><Badge tone={ROLES[i.role].tone}>{ROLES[i.role].label}</Badge></td>
				<td class="muted">{expired(i) ? 'Expired' : formatDate(i.expiresAt)}</td>
				<td class="end">
					{#if canResend(i)}<Button size="sm" variant="ghost" disabled={busy} onclick={() => onresend(i)}>Send again</Button>{/if}
					<Button size="sm" variant="ghost" onclick={() => onrevoke(i)}>Revoke</Button>
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.end { text-align: right; }
</style>
