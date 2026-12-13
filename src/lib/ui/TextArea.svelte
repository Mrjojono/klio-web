<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { cn } from '#lib/utils/cn.ts';

	type Props = HTMLTextareaAttributes & { label: string; value?: string; hint?: string; mono?: boolean };
	let { label, value = $bindable(''), hint, mono = false, id, rows = 6, ...rest }: Props = $props();
	const fieldId = $derived(id ?? `t-${label.toLowerCase().replace(/\W+/g, '-')}`);
</script>

<div class="flex w-full flex-col gap-1.5">
	<Label for={fieldId}>{label}</Label>
	<Textarea id={fieldId} {rows} bind:value class={cn('rounded-[var(--radius-sm)] bg-card px-3.5 py-2.5 focus-visible:ring-ring/25', mono && 'font-mono text-[13px]')} {...rest} />
	{#if hint}<p class="m-0 text-xs text-muted-foreground">{hint}</p>{/if}
</div>
