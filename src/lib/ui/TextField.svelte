<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & {
		label: string;
		value?: string;
		hint?: string;
		error?: string | null;
		prefix?: string;
		end?: Snippet;
	};
	let { label, value = $bindable(''), hint, error, prefix, end, id, ...rest }: Props = $props();
	const fieldId = $derived(id ?? `f-${label.toLowerCase().replace(/\W+/g, '-')}`);
</script>

<div class="field">
	<label for={fieldId}>{label}</label>
	<div class="control" class:invalid={!!error}>
		{#if prefix}<span class="prefix mono">{prefix}</span>{/if}
		<input id={fieldId} bind:value aria-invalid={!!error} aria-describedby={error || hint ? `${fieldId}-msg` : undefined} {...rest} />
		{@render end?.()}
	</div>
	{#if error || hint}
		<p id="{fieldId}-msg" class:error={!!error}>{error ?? hint}</p>
	{/if}
</div>

<style>
	.field { display: flex; flex-direction: column; gap: 6px; }
	label { font-size: 13px; font-weight: 500; }
	.control {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 44px;
		padding: 0 14px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}
	.control:focus-within { border-color: var(--faint); box-shadow: var(--focus); }
	.control.invalid { border-color: var(--red); }
	input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; }
	input:focus-visible { outline: none; }
	input::placeholder { color: var(--muted); }
	.prefix { color: var(--muted); }
	p { margin: 0; font-size: 12px; color: var(--muted); }
	p.error { color: var(--red); }
</style>
