<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import { clipboard } from '#lib/utils/clipboard.svelte.ts';

	/** Secret affiché une seule fois (clé d'API, lien d'invitation), avec copie. */
	let { title, value, ondone }: { title: string; value: string; ondone: () => void } = $props();
	const copy = clipboard();
</script>

<Notice tone="teal" {title}>
	<p>Copy it now: Klio stores only a fingerprint and cannot show it again.</p>
	<code class="mono">{value}</code>
	<div class="row">
		<Button size="sm" variant="secondary" onclick={() => copy.copy(value)}><Icon name={copy.copied ? 'check' : 'copy'} size={14} /> {copy.copied ? 'Copied' : 'Copy'}</Button>
		<Button size="sm" variant="ghost" onclick={ondone}>Done</Button>
	</div>
</Notice>

<style>
	p { margin: 0 0 8px; }
	code { display: block; padding: 8px 10px; border-radius: var(--radius-sm); background: var(--surface); word-break: break-all; font-size: 13px; }
	.row { display: flex; gap: 8px; margin-top: 10px; }
</style>
