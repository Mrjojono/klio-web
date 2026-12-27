<script lang="ts">
	import { Checkbox as UiCheckbox } from '#lib/components/ui/checkbox/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';

	let { label, checked = $bindable(false), hint, disabled = false, id, onchange }: { label: string; checked?: boolean; hint?: string; disabled?: boolean; id?: string; onchange?: (checked: boolean) => void } = $props();
	const fieldId = $derived(id ?? `c-${label.toLowerCase().replace(/\W+/g, '-')}`);
</script>

<div class="flex min-h-6 items-start gap-2.5">
	<UiCheckbox id={fieldId} bind:checked {disabled} onCheckedChange={(v) => onchange?.(v)} class="mt-0.5" />
	<div class="flex flex-col gap-0.5">
		<Label for={fieldId} class="min-h-6 cursor-pointer text-sm font-normal">{label}</Label>
		{#if hint}<span class="text-xs text-muted-foreground">{hint}</span>{/if}
	</div>
</div>
