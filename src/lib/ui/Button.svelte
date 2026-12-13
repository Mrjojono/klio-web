<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { Button as UiButton } from '#lib/components/ui/button/index.ts';
	import { cn } from '#lib/utils/cn.ts';

	/** Bouton Klio : shadcn-svelte avec les variantes du design. */
	type Props = HTMLButtonAttributes & {
		variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
		size?: 'sm' | 'md' | 'lg';
		href?: string;
		loading?: boolean;
		children: Snippet;
	};
	let { variant = 'primary', size = 'md', href, loading = false, disabled, children, class: className, ...rest }: Props = $props();

	const VARIANT = { primary: 'default', secondary: 'outline', ghost: 'ghost', danger: 'destructive' } as const;
	// Le Button shadcn accepte bouton ou lien : on lui passe le reste des attributs tel quel.
	const extra = $derived(rest as Record<string, unknown>);
	const SIZE = { sm: 'h-8 px-2.5 text-[13px]', md: 'h-9 px-3.5', lg: 'h-11 px-[18px]' } as const;
</script>

<UiButton
	{href}
	variant={VARIANT[variant]}
	class={cn('gap-2 rounded-[var(--radius)] text-sm', SIZE[size], variant === 'primary' && 'hover:bg-[var(--teal-hover)]', className as string)}
	disabled={disabled || loading}
	aria-busy={loading}
	{...extra}
>
	{#if loading}<span class="spinner" aria-hidden="true"></span>{/if}
	{@render children()}
</UiButton>

<style>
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
