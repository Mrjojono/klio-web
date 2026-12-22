<script lang="ts">
	import Notice from '#lib/ui/Notice.svelte';
	import type { Invitation } from '../types.ts';
	import SecretOnce from './SecretOnce.svelte';

	/** Résultat d'un envoi : l'e-mail est parti ou non ; le lien reste à copier en secours. */
	let { invitation, ondone }: { invitation: Invitation; ondone: () => void } = $props();
	const link = $derived(`${location.origin}/invite?token=${encodeURIComponent(invitation.token ?? '')}`);
</script>

{#if invitation.emailed}
	<Notice tone="teal" title="Invitation sent">Klio e-mailed {invitation.email}. If nothing arrives, share the link below.</Notice>
{:else}
	<Notice tone="linen" title="No e-mail was sent">Send this link to {invitation.email} yourself.</Notice>
{/if}
<SecretOnce title="Invitation link (valid 7 days)" value={link} {ondone} />
