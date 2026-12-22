<script lang="ts">
	import { device, place } from '#lib/features/links/clickMeta.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import { formatRelative } from '#lib/utils/format.ts';
	import { liveClicks } from '../live.svelte.ts';

	/** `code` : un seul lien ; sinon tous les liens. */
	let { code, showLink = !code }: { code?: string; showLink?: boolean } = $props();
	const live = liveClicks(() => ({ link: code }));
</script>

<div class="head">
	<span class="dot" class:on={live.connected} aria-hidden="true"></span>
	<span class="muted">{live.connected ? 'Live: new clicks appear here as they happen.' : 'Connecting…'}</span>
</div>

{#if live.items.length}
	<ul>
		{#each live.items as e (e.click.id)}
			<li>
				{#if showLink}<a class="mono" href="/links/{e.code}">/{e.code}</a>{/if}
				<span>{place(e.click).main}</span>
				<span class="muted">{device(e.click).main}{e.click.language ? ` · ${e.click.language}` : ''}</span>
				{#if e.click.network === 'hosting'}<Badge tone="rose">Scanner</Badge>{:else if e.click.isBot}<Badge tone="stone">Bot</Badge>{/if}
				<time class="muted">{formatRelative(e.click.clickedAt)}</time>
			</li>
		{/each}
	</ul>
{:else}
	<p class="muted empty">Waiting for clicks…</p>
{/if}

<style>
	.head { display: flex; align-items: center; gap: 8px; font-size: 13px; }
	.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--faint); }
	.dot.on { background: var(--teal); box-shadow: 0 0 0 3px var(--teal-tint); animation: pulse 2s ease-in-out infinite; }
	@keyframes pulse { 50% { box-shadow: 0 0 0 6px transparent; } }
	ul { list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; }
	li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--border-soft); font-size: 14px; animation: rise 0.3s ease-out; }
	li time { margin-left: auto; font-size: 12px; white-space: nowrap; }
	@keyframes rise { from { opacity: 0; transform: translateY(-4px); } }
	.empty { margin: 12px 0 0; font-size: 13px; }
</style>
