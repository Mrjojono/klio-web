<script lang="ts">
	let { label, value, delta = null, hint }: { label: string; value: string; delta?: string | null; hint?: string } = $props();
	const down = $derived(delta?.startsWith('-') ?? false);
</script>

<div class="tile">
	<p class="label">{label}</p>
	<p class="value">{value}</p>
	{#if delta || hint}
		<p class="hint">
			{#if delta}<span class="delta" class:down>{delta}</span>{/if}
			{#if hint}<span class="muted">{hint}</span>{/if}
		</p>
	{/if}
</div>

<style>
	.tile { display: flex; flex-direction: column; gap: 6px; padding: 18px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); }
	p { margin: 0; }
	.label { font-size: 13px; color: var(--muted); }
	.value { font-size: 30px; font-weight: 600; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
	.hint { display: flex; gap: 6px; font-size: 12px; }
	.delta { color: var(--teal-ink); font-weight: 600; }
	.delta.down { color: var(--red); }
</style>
