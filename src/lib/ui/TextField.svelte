<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { cn } from '#lib/utils/cn.ts';

	/** Champ de formulaire : libellé, aide ou erreur, préfixe et action en fin de champ (shadcn-svelte). */
	type Props = Omit<HTMLInputAttributes, 'type' | 'files'> & {
		label: string;
		type?: 'text' | 'url' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'date' | 'datetime-local';
		value?: string;
		hint?: string;
		error?: string | null;
		prefix?: string;
		/** Libellé lu par les lecteurs d'écran seulement (barre de recherche…). */
		hideLabel?: boolean;
		start?: Snippet;
		end?: Snippet;
	};
	let { label, type = 'text', value = $bindable(''), hint, error, prefix, hideLabel = false, start, end, id, class: className, ...rest }: Props = $props();
	const fieldId = $derived(id ?? `f-${label.toLowerCase().replace(/\W+/g, '-')}`);
	const msgId = $derived(error || hint ? `${fieldId}-msg` : undefined);
</script>

<div class={cn('flex w-full flex-col gap-1.5', className as string)}>
	<Label for={fieldId} class={hideLabel ? 'sr-only' : ''}>{label}</Label>
	{#if prefix || start || end}
		<div class="group flex h-11 w-full items-center gap-2.5 rounded-[var(--radius-sm)] border border-input bg-card px-3.5 shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/25" class:border-destructive={!!error}>
			{@render start?.()}
			{#if prefix}<span class="mono shrink-0 text-muted-foreground">{prefix}</span>{/if}
			<Input id={fieldId} {type} bind:value aria-invalid={!!error} aria-describedby={msgId} class="h-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent" {...rest} />
			{@render end?.()}
		</div>
	{:else}
		<Input id={fieldId} {type} bind:value aria-invalid={!!error} aria-describedby={msgId} class="h-11 rounded-[var(--radius-sm)] bg-card px-3.5 focus-visible:ring-ring/25" {...rest} />
	{/if}
	{#if error || hint}
		<p id={msgId} class={cn('m-0 text-xs text-muted-foreground', error && 'text-destructive')}>{error ?? hint}</p>
	{/if}
</div>
