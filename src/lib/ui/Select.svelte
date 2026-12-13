<script lang="ts">
	import { Label } from '#lib/components/ui/label/index.ts';
	import * as UiSelect from '#lib/components/ui/select/index.ts';
	import { cn } from '#lib/utils/cn.ts';

	/** Menu déroulant (shadcn-svelte / bits-ui). `full` : prend toute la largeur (formulaires). */
	type Option = { value: string; label: string };
	type Props = { label?: string; 'aria-label'?: string; value?: string; options: Option[]; full?: boolean; id?: string; onchange?: (value: string) => void };
	let { label, value = $bindable(''), options, full = false, id, onchange, 'aria-label': ariaLabel }: Props = $props();
	const fieldId = $derived(id ?? `s-${(label ?? ariaLabel ?? 'select').toLowerCase().replace(/\W+/g, '-')}`);
	const selected = $derived(options.find((o) => o.value === value)?.label ?? 'Select…');
</script>

<div class={cn('flex flex-col gap-1.5', full && 'w-full')}>
	{#if label}<Label for={fieldId}>{label}</Label>{/if}
	<UiSelect.Root type="single" bind:value onValueChange={(v) => onchange?.(v)}>
		<UiSelect.Trigger id={fieldId} aria-label={label ? undefined : ariaLabel} class={cn('h-11! min-w-44 rounded-[var(--radius-sm)] bg-card px-3.5 text-sm', full && 'w-full')}>
			{selected}
		</UiSelect.Trigger>
		<UiSelect.Content>
			{#each options as o (o.value)}
				<UiSelect.Item value={o.value} label={o.label}>{o.label}</UiSelect.Item>
			{/each}
		</UiSelect.Content>
	</UiSelect.Root>
</div>
