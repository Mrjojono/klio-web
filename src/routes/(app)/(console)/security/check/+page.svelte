<script lang="ts">
	import EditorsOnly from '#lib/features/workspace/components/EditorsOnly.svelte';
	import { checkUrl } from '#lib/features/security/api.ts';
	import ScanResult from '#lib/features/security/components/ScanResult.svelte';
	import type { Scan } from '#lib/features/security/types.ts';
	import Button from '#lib/ui/Button.svelte';
	import Checkbox from '#lib/ui/Checkbox.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';

	let url = $state('');
	let screenshot = $state(false);
	let scan = $state<Scan | null>(null);
	const check = action(checkUrl);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		scan = (await check.run(url.trim(), screenshot)) ?? null;
	}
</script>

<PageHeader title="Link checker" subtitle="Follow a suspicious link safely: final destination, threat feeds, lookalike domains, domain age." />

<EditorsOnly>
<form onsubmit={submit}>
	<TextField label="URL to check" type="url" required placeholder="https://…" bind:value={url} />
	<Checkbox label="Take a screenshot of the final page" hint="Requires SCREENSHOT_URL on the server." bind:checked={screenshot} />
	<div><Button type="submit" loading={check.pending}>Check link</Button></div>
</form>

{#if check.error}<Notice title="The check failed">{check.error.message}</Notice>{/if}
{#if scan}<ScanResult {scan} />{/if}
</EditorsOnly>

<style>
	form { display: flex; flex-direction: column; gap: 14px; }
</style>
