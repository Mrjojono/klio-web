<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { listInvitations, revokeInvitation } from '../api.ts';
	import type { Invitation } from '../types.ts';
	import InvitationsTable from './InvitationsTable.svelte';
	import InviteForm from './InviteForm.svelte';

	const invitations = resource(listInvitations);
	const revoke = action(async (i: Invitation) => {
		await revokeInvitation(i.id);
		await invitations.reload();
	});
</script>

<Card title="Invite someone">
	<InviteForm oninvited={() => invitations.reload()} />
</Card>

{#if invitations.error ?? revoke.error}<Notice>{(invitations.error ?? revoke.error)?.message}</Notice>{/if}
{#if invitations.data?.items.length}
	<Card title="Pending invitations" padded={false}>
		<InvitationsTable invitations={invitations.data.items} onrevoke={revoke.run} />
	</Card>
{/if}
