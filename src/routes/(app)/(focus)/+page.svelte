<script lang="ts">
	import EditorsOnly from '#lib/features/workspace/components/EditorsOnly.svelte';
	import CreateLinkForm from '#lib/features/links/components/CreateLinkForm.svelte';
	import LinkReady from '#lib/features/links/components/LinkReady.svelte';
	import type { Link } from '#lib/features/links/types.ts';

	let created = $state<Link | null>(null);
</script>

<section>
	<EditorsOnly>
	<h1>Make it shorter.</h1>
	<p class="muted">One link. A thousand possibilities. Every click traced, every destination checked.</p>
	{#if created}
		<LinkReady link={created} onreset={() => (created = null)} />
	{:else}
		<CreateLinkForm oncreated={(link) => (created = link)} />
	{/if}
	<p class="foot muted">Secure links. Trackable clicks. Verifiable traces.</p>
	<p class="foot muted">Expiration, password, routing and webhooks are set in the link details.</p>
	</EditorsOnly>
</section>

<style>
	section { width: min(560px, 100%); display: flex; flex-direction: column; gap: 20px; }
	h1, h1 + p { text-align: center; }
	h1 { margin: 0; font-family: var(--font-serif); font-weight: 400; font-size: 56px; line-height: 1; letter-spacing: -0.01em; }
	p { margin: 0; font-size: 16px; }
	.foot { font-size: 13px; text-align: center; }
</style>
