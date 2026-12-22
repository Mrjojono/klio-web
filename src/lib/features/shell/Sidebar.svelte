<script lang="ts">
	import { page } from '$app/state';
	import { session } from '#lib/features/auth/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Logo from '#lib/ui/Logo.svelte';
	import WorkspaceSwitcher from '#lib/features/workspace/components/WorkspaceSwitcher.svelte';
	import { isActive, NAV } from './nav.ts';

	// Mobile : la navigation est un menu déroulant, refermé à chaque changement de page.
	let open = $state(false);
	$effect(() => {
		void page.url.pathname;
		open = false;
	});
</script>

<aside class:open>
	<div class="top">
		<a class="brand" href="/"><Logo size={32} /></a>
		<button class="toggle" aria-expanded={open} aria-controls="main-nav" onclick={() => (open = !open)}>
			<Icon name={open ? 'close' : 'menu'} size={20} /><span class="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
		</button>
	</div>
	<div class="create"><WorkspaceSwitcher />{#if session.canEdit}<Button href="/" class="w-full"><Icon name="plus" /> Create link</Button>{/if}</div>
	<nav aria-label="Main" id="main-nav">
		{#each NAV as group (group.label)}
			<div class="group">
				<p>{group.label}</p>
				{#each group.items.filter((i) => session.canEdit || !i.editors) as item (item.href)}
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
		<div class="who">
			{#if session.user}<span class="ellipsis">{session.user.name}</span>{:else}<span>Admin key</span>{/if}
			<button class="item logout" onclick={() => session.logout()}><Icon name="out" /> Sign out</button>
		</div>
	{/if}
</aside>
{#if open}<button class="scrim" aria-label="Close menu" onclick={() => (open = false)}></button>{/if}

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
	.top { display: flex; align-items: center; justify-content: space-between; }
	.brand { padding: 4px 10px; color: var(--ink); text-decoration: none; }
	.toggle { display: none; width: 40px; height: 40px; align-items: center; justify-content: center; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); color: var(--ink); cursor: pointer; }
	.scrim { display: none; }
	nav { display: flex; flex-direction: column; gap: 12px; flex: 1; min-height: 0; overflow-y: auto; }
	/* Indice de défilement : collé en bas tant qu'il reste des entrées, rangé après la dernière ensuite. */
	nav::after {
		content: '';
		position: sticky;
		bottom: 0;
		flex: 0 0 28px;
		margin-top: -12px;
		background: linear-gradient(to bottom, transparent, var(--surface));
		pointer-events: none;
	}
	.group { display: flex; flex-direction: column; gap: 2px; }
	p { margin: 0; padding: 0 10px 6px; font-size: 12px; font-weight: 500; color: var(--muted); }
	.item {
		display: flex;
		align-items: center;
		gap: 10px;
		height: 34px;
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
	.create { display: flex; flex-direction: column; gap: 10px; }
	.who { display: flex; flex-direction: column; gap: 2px; border-top: 1px solid var(--border); padding-top: 10px; }
	.who > span { padding: 0 10px; font-size: 13px; color: var(--muted); }
	@media (max-width: 900px) {
		aside { z-index: 20; height: auto; max-height: 100vh; flex-basis: 100%; gap: 0; padding: 10px 12px; border-right: 0; border-bottom: 1px solid var(--border); }
		.toggle { display: inline-flex; }
		.create, nav, .who { display: none; }
		aside.open { gap: 16px; padding-bottom: 16px; box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08); }
		aside.open .create, aside.open .who { display: flex; }
		aside.open nav { display: flex; overflow-y: auto; }
		.scrim { display: block; position: fixed; inset: 0; z-index: 10; border: 0; background: rgba(23, 23, 23, 0.2); }
	}
</style>
