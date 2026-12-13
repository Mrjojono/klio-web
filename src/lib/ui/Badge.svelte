<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Tone } from './tone.ts';

	let { tone = 'stone', dot = true, children }: { tone?: Tone; dot?: boolean; children: Snippet } = $props();
</script>

<span class="badge {tone}">
	{#if dot}<span class="dot" aria-hidden="true"></span>{/if}
	{@render children()}
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 24px;
		padding: 0 10px;
		border-radius: var(--radius-sm);
		font-family: var(--font-sans);
		font-size: 12px;
		font-weight: 500;
		white-space: nowrap;
	}
	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
	}
	.teal { background: var(--teal-tint); color: var(--teal-ink); }
	.linen { background: var(--linen-tint); color: var(--linen-ink); }
	.rose { background: var(--rose-tint); color: #8a3b30; }
	.red { background: var(--red-tint); color: var(--red); }
	.stone { background: var(--stone-tint); color: var(--ink-soft); }
</style>
