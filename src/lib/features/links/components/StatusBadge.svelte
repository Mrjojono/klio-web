<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import { LINK_STATUS } from '../status.ts';
	import type { LinkStatus } from '../types.ts';

	let { status }: { status: LinkStatus } = $props();
	const s = $derived(LINK_STATUS[status]);
</script>

<Badge tone={s.tone}>{s.label}</Badge>
