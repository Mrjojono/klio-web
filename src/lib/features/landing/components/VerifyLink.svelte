<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { verifyPath } from '../verify.ts';

	// La page de vérification est servie par le backend, pour les liens aux statistiques publiques.
	let value = $state('');
	let invalid = $state(false);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const path = verifyPath(value);
		invalid = !path;
		if (path) location.assign(path);
	}
</script>

<form onsubmit={submit}>
	<TextField
		label="Verify a link"
		placeholder="Short link or code"
		autocomplete="off"
		required
		hint="Works for links with public statistics."
		error={invalid ? 'Enter a short link or its code.' : undefined}
		bind:value
	/>
	<Button type="submit" variant="secondary" size="lg">Verify</Button>
</form>

<style>
	form { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; width: min(360px, 100%); }
	form > :global(button) { margin-top: 20px; }
</style>
