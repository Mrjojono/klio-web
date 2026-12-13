<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Props = HTMLButtonAttributes & {
		variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
		size?: 'md' | 'lg';
		href?: string;
		loading?: boolean;
		children: Snippet;
	};
	let { variant = 'primary', size = 'md', href, loading = false, disabled, children, ...rest }: Props = $props();
</script>

{#if href}
	<a {href} class="btn {variant} {size}">{@render children()}</a>
{:else}
	<button class="btn {variant} {size}" disabled={disabled || loading} aria-busy={loading} {...rest}>
		{#if loading}<span class="spinner" aria-hidden="true"></span>{/if}
		{@render children()}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		height: 36px;
		padding: 0 14px;
		border: 1px solid transparent;
		border-radius: var(--radius);
		font-size: 14px;
		font-weight: 500;
		text-decoration: none;
		cursor: pointer;
		white-space: nowrap;
	}
	.lg { height: 44px; padding: 0 18px; }
	.btn:disabled { opacity: 0.55; cursor: not-allowed; }
	.primary { background: var(--teal); color: #fff; }
	.primary:hover:not(:disabled) { background: var(--teal-hover); color: #fff; }
	.secondary { background: var(--surface); border-color: var(--border); color: var(--ink); }
	.secondary:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
	.ghost { background: transparent; color: var(--muted); }
	.ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
	.danger { background: var(--surface); border-color: var(--red-tint); color: var(--red); }
	.danger:hover:not(:disabled) { background: var(--red-tint); }
	.spinner {
		width: 14px;
		height: 14px;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.7s linear infinite;
	}
	@keyframes spin { to { transform: rotate(360deg); } }
</style>
