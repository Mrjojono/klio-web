<script lang="ts">
	import { page } from '$app/state';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Logo from '#lib/ui/Logo.svelte';
	import { isActive, NAV } from './nav.ts';
</script>

<aside>
	<a class="brand" href="/"><Logo size={32} /></a>
	<nav aria-label="Main">
		{#each NAV as group (group.label)}
			<div class="group">
				<p>{group.label}</p>
				{#each group.items as item (item.href)}
					<a href={item.href} class="item" class:on={isActive(item.href, page.url.pathname)}
						aria-current={isActive(item.href, page.url.pathname) ? 'page' : undefined}>
						<Icon name={item.icon} />
						{item.label}
					</a>
				{/each}
			</div>
		{/each}
	</nav>
	{#if session.required}
		<button class="item logout" onclick={() => session.logout()}><Icon name="out" /> Sign out</button>
	{/if}
</aside>

<style>
	aside {
		position: sticky;
		top: 0;
		height: 100vh;
		flex: 0 0 var(--sidebar);
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: 16px 12px;
		background: var(--surface);
		border-right: 1px solid var(--border);
	}
	.brand { padding: 4px 10px; color: var(--ink); text-decoration: none; }
	nav { display: flex; flex-direction: column; gap: 16px; flex: 1; overflow-y: auto; }
	.group { display: flex; flex-direction: column; gap: 2px; }
	p { margin: 0; padding: 0 10px 6px; font-size: 12px; font-weight: 500; color: var(--muted); }
	.item {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 36px;
		padding: 0 10px;
		border: 0;
		border-radius: var(--radius-sm);
		background: transparent;
		color: var(--ink-soft);
		font-size: 14px;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
	}
	.item:hover { background: var(--hover); color: var(--ink); }
	.item.on { background: var(--teal-nav); color: var(--teal-ink); }
	@media (max-width: 900px) {
		aside { position: static; height: auto; flex-basis: 100%; border-right: 0; border-bottom: 1px solid var(--border); }
		nav { flex-direction: row; flex-wrap: wrap; }
	}
</style>
