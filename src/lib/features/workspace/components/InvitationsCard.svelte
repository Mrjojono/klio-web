<script lang="ts">
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { listInvitations, resendInvitation, revokeInvitation } from '../api.ts';
	import type { Invitation } from '../types.ts';
	import InvitationSent from './InvitationSent.svelte';
	import InvitationsTable from './InvitationsTable.svelte';
	import InviteForm from './InviteForm.svelte';

	const invitations = resource(listInvitations);
	let sent = $state<Invitation | null>(null);
	async function show(i: Invitation) {
		sent = i;
		await invitations.reload();
	}
	const resend = action(async (i: Invitation) => show(await resendInvitation(i.id)));
	const revoke = action(async (i: Invitation) => {
		await revokeInvitation(i.id);
		if (sent?.id === i.id) sent = null;
		await invitations.reload();
	});
	const error = $derived(invitations.error ?? resend.error ?? revoke.error);
</script>

<Card title="Invite someone">
	{#if sent}
		<InvitationSent invitation={sent} ondone={() => (sent = null)} />
	{:else}
		<InviteForm oninvited={show} />
	{/if}
</Card>

{#if error}<Notice>{error.message}</Notice>{/if}
{#if invitations.data?.items.length}
	<Card title="Pending invitations" padded={false}>
		<InvitationsTable invitations={invitations.data.items} onresend={resend.run} onrevoke={revoke.run} busy={resend.pending} />
	</Card>
{/if}
