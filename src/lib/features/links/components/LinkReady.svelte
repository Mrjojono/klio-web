<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { clipboard } from '#lib/utils/clipboard.svelte.ts';
	import { shortUrl } from '#lib/utils/format.ts';
	import { qrUrl } from '../api.ts';
	import type { Link } from '../types.ts';

	let { link, onreset }: { link: Link; onreset: () => void } = $props();
	const clip = clipboard();
</script>

<div class="ready">
	<p class="label">Your link is ready</p>
	<div class="row">
		<a class="short mono" href={link.shortUrl} target="_blank" rel="noreferrer">{shortUrl(link.shortUrl)}</a>
		<Button onclick={() => clip.copy(link.shortUrl)}>
			<Icon name={clip.copied ? 'check' : 'copy'} size={15} />{clip.copied ? 'Copied' : 'Copy'}
		</Button>
	</div>
	<p class="muted">→ {shortUrl(link.targetUrl, 70)}</p>
	<img src={qrUrl(link, 160)} alt="QR code for {link.shortUrl}" width="160" height="160" />
	<div class="actions">
		<Button variant="secondary" href="/links/{link.code}">View details</Button>
		<Button variant="ghost" onclick={onreset}>Shorten another</Button>
	</div>
</div>

<style>
	.ready { display: flex; flex-direction: column; gap: 14px; animation: rise 0.3s ease-out; }
	.label { margin: 0; font-size: 13px; font-weight: 500; color: var(--muted); }
	.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); }
	.short { font-size: 18px; color: var(--ink); text-decoration: none; }
	p { margin: 0; }
	img { border: 1px solid var(--border); border-radius: var(--radius); background: #fff; }
	.actions { display: flex; gap: 8px; }
	@keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
</style>
