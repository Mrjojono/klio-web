<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { formatDate } from '#lib/utils/format.ts';
	import { atLeast, grantable, ROLES } from '../roles.ts';
	import type { Member, WorkspaceRole } from '../types.ts';

	let { members, onrole, onremove }: {
		members: Member[];
		onrole: (m: Member, role: WorkspaceRole) => void;
		onremove: (m: Member) => void;
	} = $props();

	const own = $derived(session.role);
	// Un admin ne modifie ni les owners ni ceux qui ont plus que lui.
	const editable = (m: Member) => atLeast(own, 'ADMIN') && atLeast(own, m.role) && m.userId !== session.user?.id;
</script>

<table class="table">
	<thead><tr><th>Name</th><th>E-mail</th><th>Role</th><th>Since</th><th></th></tr></thead>
	<tbody>
		{#each members as m (m.userId)}
			<tr>
				<td>{m.name}{#if m.userId === session.user?.id}<span class="muted">&nbsp;(you)</span>{/if}</td>
				<td class="muted">{m.email}</td>
				<td>
					{#if editable(m)}
						<Select aria-label="Role of {m.name}" value={m.role} options={grantable(own)} onchange={(r) => r !== m.role && onrole(m, r as WorkspaceRole)} />
					{:else}
						<Badge tone={ROLES[m.role].tone}>{ROLES[m.role].label}</Badge>
					{/if}
				</td>
				<td class="muted">{formatDate(m.createdAt)}</td>
				<td class="end">
					{#if editable(m) || m.userId === session.user?.id}
						<Button size="sm" variant="ghost" onclick={() => onremove(m)}>
							<Icon name={m.userId === session.user?.id ? 'out' : 'trash'} size={14} />
							{m.userId === session.user?.id ? 'Leave' : 'Remove'}
						</Button>
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	.end { text-align: right; }
</style>
