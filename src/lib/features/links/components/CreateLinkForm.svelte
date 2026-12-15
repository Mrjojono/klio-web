<script lang="ts">
	import { verifiedHostnames } from '#lib/features/domains/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Select from '#lib/ui/Select.svelte';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { createLink } from '../api.ts';
	import type { Link } from '../types.ts';

	let { oncreated, host = location.host }: { oncreated: (link: Link) => void; host?: string } = $props();

	let targetUrl = $state('');
	let alias = $state('');
	// Domaines vérifiés du workspace ; '' = adresse de Klio.
	const domains = resource(verifiedHostnames);
	let domain = $state('');
	const domainOptions = $derived([{ value: '', label: host }, ...(domains.data ?? []).map((d) => ({ value: d, label: d }))]);
	const create = action(createLink);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		const link = await create.run({
			targetUrl: targetUrl.trim(),
			...(alias.trim() ? { alias: alias.trim() } : {}),
			...(domain ? { domain } : {})
		});
		if (link) oncreated(link);
	}

	async function paste() {
		targetUrl = (await navigator.clipboard.readText()).trim();
	}
</script>

<form onsubmit={submit}>
	<TextField label="Destination URL" type="url" required placeholder="https://example.com/very/long/link" bind:value={targetUrl}>
		{#snippet end()}
			<Button type="button" variant="ghost" onclick={paste}><Icon name="copy" size={15} /> Paste</Button>
		{/snippet}
	</TextField>
	{#if domains.data?.length}
		<Select label="Domain" full options={domainOptions} bind:value={domain} />
	{/if}
	<TextField label="Custom alias (optional)" prefix="{domain || host} /" placeholder="summer27" bind:value={alias}
		pattern="[A-Za-z0-9_\-]{'{'}3,64{'}'}" title="3 to 64 letters, digits, - or _" />

	{#if create.error}
		<Notice title={create.error.code === 'UNSAFE_URL' ? 'This destination looks dangerous' : 'Could not create the link'}>
			{create.error.message}
		</Notice>
	{/if}

	<Button type="submit" size="lg" loading={create.pending}>Shorten link <Icon name="arrow" /></Button>
</form>

<style>
	form { display: flex; flex-direction: column; gap: 16px; }
</style>
