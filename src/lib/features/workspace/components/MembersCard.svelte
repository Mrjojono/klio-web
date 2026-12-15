<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Card from '#lib/ui/Card.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { changeRole, listMembers, removeMember } from '../api.ts';
	import type { Member, WorkspaceRole } from '../types.ts';
	import MembersTable from './MembersTable.svelte';

	const members = resource(listMembers);
	const update = action(async (m: Member, role: WorkspaceRole) => {
		await changeRole(m.userId, role);
		await members.reload();
	});
	const remove = action(async (m: Member) => {
		const self = m.userId === session.user?.id;
		if (!confirm(self ? 'Leave this workspace? You will lose access to its data.' : `Remove ${m.name} from this workspace?`)) return;
		await removeMember(m.userId);
		if (self) return session.switchTo('');
		await members.reload();
	});
	const error = $derived(members.error ?? update.error ?? remove.error);
</script>

<Card title="Members" padded={false}>
	{#if error}<div class="pad"><Notice>{error.code === 'LAST_OWNER' ? 'A workspace needs at least one owner: make someone else owner first.' : error.message}</Notice></div>{/if}
	{#if members.data}
		<MembersTable members={members.data.items} onrole={update.run} onremove={remove.run} />
	{/if}
</Card>

<style>
	.pad { padding: 16px 16px 0; }
</style>
