<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { formatInt } from '#lib/utils/format.ts';
	import { createPlace, updatePlace, type QrPlace } from '../api.ts';
	import { myPosition, parsePosition, showPosition } from '../position.ts';

	/** Ajout d'un lieu, ou correction d'un lieu existant. */
	let { place, onsaved, oncancel }: { place?: QrPlace; onsaved: () => void; oncancel?: () => void } = $props();
	// svelte-ignore state_referenced_locally
	let name = $state(place?.name ?? '');
	// svelte-ignore state_referenced_locally
	let where = $state(place ? showPosition(place) : '');
	let accuracy = $state<number | null>(null);
	const position = $derived(parsePosition(where));

	const locate = action(async () => {
		const p = await myPosition();
		where = showPosition(p);
		accuracy = p.accuracy;
	});
	const save = action(async () => {
		if (!position) return;
		const body = { name: name.trim(), ...position };
		await (place ? updatePlace(place.id, body) : createPlace(body));
		if (!place) name = where = '';
		accuracy = null;
		onsaved();
	});
	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (name.trim() && position) save.run();
	}
</script>

<form onsubmit={submit}>
	<TextField id="place-name-{place?.id ?? 'new'}" label="Place" placeholder="e.g. Kara market, north gate" maxlength={100} bind:value={name} />
	<TextField
		id="place-position-{place?.id ?? 'new'}"
		label="Position"
		placeholder="9.5511, 1.1861"
		hint={accuracy === null ? 'Latitude, longitude. In Google Maps, right-click the place to copy them.' : `From this device, within about ${formatInt(Math.round(accuracy))} m.`}
		error={where.trim() && !position ? 'Write it as latitude, longitude: 9.5511, 1.1861' : null}
		bind:value={() => where, (v) => ((where = v), (accuracy = null))}
	/>
	<div class="actions">
		<Button variant="secondary" loading={locate.pending} onclick={() => locate.run()}>Use my position</Button>
		<Button type="submit" loading={save.pending} disabled={!name.trim() || !position}>{place ? 'Save' : 'Add place'}</Button>
		{#if oncancel}<Button variant="ghost" onclick={oncancel}>Cancel</Button>{/if}
	</div>
</form>
{#if locate.error}<Notice>{locate.error.message}</Notice>{/if}
{#if save.error}<Notice>{save.error.message}</Notice>{/if}

<style>
	form { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: start; }
	.actions { display: flex; gap: 8px; flex-wrap: wrap; padding-top: 24px; }
	@media (max-width: 900px) { form { grid-template-columns: 1fr; } .actions { padding-top: 0; } }
</style>
