<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Tone } from './tone.ts';

	let { tone = 'red', title, children }: { tone?: Tone; title?: string; children?: Snippet } = $props();
</script>

<div class="notice {tone}" role={tone === 'red' ? 'alert' : 'status'}>
	{#if title}<strong>{title}</strong>{/if}
	{@render children?.()}
</div>

<style>
	.notice { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; border-radius: var(--radius); font-size: 13px; }
	.red { background: var(--red-tint); color: var(--red); }
	.linen { background: var(--linen-tint); color: var(--linen-ink); }
	.teal { background: var(--teal-tint); color: var(--teal-ink); }
	.rose { background: var(--rose-tint); color: #8a3b30; }
	.stone { background: var(--stone-tint); color: var(--ink-soft); }
</style>
