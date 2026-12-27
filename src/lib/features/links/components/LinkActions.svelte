<script lang="ts">
	import { session } from '#lib/features/auth/session.svelte.ts';
	import { goto } from '$app/navigation';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { clipboard } from '#lib/utils/clipboard.svelte.ts';
	import { deleteLink, rescanLink, updateLink } from '../api.ts';
	import type { Link } from '../types.ts';

	let { link, onchange }: { link: Link; onchange: (link: Link) => void } = $props();
	const clip = clipboard();

	const rescan = action(async () => onchange((await rescanLink(link.code)).link));
	const toggle = action(async () =>
		onchange(await updateLink(link.code, { status: link.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE' }))
	);
	const remove = action(async () => {
		if (!confirm(`Delete /${link.code}? Its clicks and statistics are deleted too. The address stays reserved for this workspace.`)) return;
		await deleteLink(link.code);
		await goto('/links');
	});
	const error = $derived(rescan.error ?? toggle.error ?? remove.error);
</script>

<div class="actions">
	<Button variant="secondary" onclick={() => clip.copy(link.shortUrl)}>
		<Icon name={clip.copied ? 'check' : 'copy'} size={15} />{clip.copied ? 'Copied' : 'Copy link'}
	</Button>
	<Button variant="secondary" href="/links/{link.code}/evidence"><Icon name="anchor" size={15} /> Evidence report</Button>
	{#if session.canEdit}
	<Button variant="secondary" loading={rescan.pending} onclick={() => rescan.run()}><Icon name="refresh" size={15} /> Rescan</Button>
	{#if link.status === 'ACTIVE' || link.status === 'DISABLED'}
		<Button variant="secondary" loading={toggle.pending} onclick={() => toggle.run()}>
			<Icon name={link.status === 'ACTIVE' ? 'pause' : 'play'} size={15} />{link.status === 'ACTIVE' ? 'Disable' : 'Enable'}
		</Button>
	{/if}
	<Button variant="danger" loading={remove.pending} onclick={() => remove.run()}><Icon name="trash" size={15} /> Delete</Button>
	{/if}
</div>
{#if error}<Notice>{error.message}</Notice>{/if}

<style>
	.actions { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
