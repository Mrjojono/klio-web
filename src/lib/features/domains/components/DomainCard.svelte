<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextField from '#lib/ui/TextField.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { clipboard } from '#lib/utils/clipboard.svelte.ts';
	import { formatRelative } from '#lib/utils/format.ts';
	import { removeDomain, setRootRedirect, verifyDomain } from '../api.ts';
	import type { Domain } from '../types.ts';

	/** Un domaine : état, enregistrements DNS à créer, vérification, redirection de la racine. */
	let { domain, editable, onchange, onremoved }: {
		domain: Domain;
		editable: boolean;
		onchange: (d: Domain) => void;
		onremoved: () => void;
	} = $props();

	const copy = clipboard();
	let root = $state('');
	$effect(() => {
		root = domain.rootRedirectUrl ?? '';
	});

	const verify = action(async () => onchange(await verifyDomain(domain.id)));
	const saveRoot = action(async () => onchange(await setRootRedirect(domain.id, root.trim() || null)));
	const remove = action(async () => {
		if (!confirm(`Remove ${domain.hostname}?`)) return;
		await removeDomain(domain.id);
		onremoved();
	});
	const error = $derived(verify.error ?? saveRoot.error ?? remove.error);

	const records = $derived([
		{ type: 'TXT', name: domain.dns.txt.name, value: domain.dns.txt.value, why: 'Proves you own the domain' },
		{ type: 'CNAME', name: domain.dns.cname.name, value: domain.dns.cname.target, why: 'Sends visitors to Klio' }
	]);
</script>

<Card>
	<div class="head">
		<div>
			<h3 class="mono">{domain.hostname}</h3>
			<p class="muted">
				{#if domain.verified}
					Verified {formatRelative(domain.verifiedAt)}. Short links can use it.
				{:else if domain.lastError}
					{domain.lastError}{domain.lastCheckedAt ? ` · checked ${formatRelative(domain.lastCheckedAt)}` : ''}
				{:else}
					Create the records below, then verify.
				{/if}
			</p>
		</div>
		<Badge tone={domain.verified ? 'teal' : 'linen'}>{domain.verified ? 'Verified' : 'Pending'}</Badge>
	</div>

	<div class="scroll">
		<table>
			<thead><tr><th>Type</th><th>Name</th><th>Value</th><th></th></tr></thead>
			<tbody>
				{#each records as r (r.type)}
					<tr>
						<td><span class="mono">{r.type}</span></td>
						<td class="mono">{r.name}</td>
						<td class="mono value">{r.value}</td>
						<td class="end">
							<button class="link" type="button" onclick={() => copy.copy(r.value)} title="Copy value"><Icon name="copy" size={14} /></button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if domain.https.managed}
		<p class="https small" class:warn={domain.https.status === 'error'}>
			{#if !domain.verified}
				HTTPS: set up automatically once the domain is verified.
			{:else if domain.https.status === 'attached'}
				<Icon name="check" size={12} /> HTTPS active: the certificate is issued and renewed automatically.
			{:else if domain.https.status === 'pending'}
				HTTPS pending: the certificate is issued once the CNAME record points to {domain.dns.cname.target}. Click “Check again” in a few minutes.
			{:else if domain.https.status === 'error'}
				HTTPS not set up: {domain.https.error ?? 'unknown error'}. Click “Check again” to retry.
			{:else}
				HTTPS: click “Check again” to set it up.
			{/if}
		</p>
	{:else}
		<p class="muted small">The TXT record proves you own the domain. The CNAME sends visitors to Klio; your proxy must also serve HTTPS for it.</p>
	{/if}

	{#if editable}
		<div class="row">
			<TextField label="Root redirect" type="url" placeholder="https://example.com" hint="Empty: the domain root shows nothing." bind:value={root} />
			<div class="buttons">
				<Button variant="secondary" loading={saveRoot.pending} onclick={() => saveRoot.run()}>Save</Button>
				<Button loading={verify.pending} onclick={() => verify.run()}>{domain.verified ? 'Check again' : 'Verify'}</Button>
				<Button variant="ghost" loading={remove.pending} onclick={() => remove.run()}>Remove</Button>
			</div>
		</div>
	{/if}
	{#if error}<Notice>{error.message}</Notice>{/if}
</Card>

<style>
	.head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
	h3 { margin: 0 0 4px; font-size: 16px; font-weight: 600; }
	p { margin: 0; font-size: 13px; }
	.small { margin-top: 8px; font-size: 12px; }
	.https { color: var(--ink-soft); display: flex; align-items: center; gap: 6px; }
	.https.warn { color: var(--red); }
	.scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius-sm); }
	table { width: 100%; border-collapse: collapse; font-size: 13px; }
	th { text-align: left; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); font-weight: 600; padding: 10px 12px; border-bottom: 1px solid var(--border); }
	td { padding: 10px 12px; border-bottom: 1px solid var(--border-soft); }
	tr:last-child td { border-bottom: 0; }
	.value { word-break: break-all; }
	.end { text-align: right; }
	.link { border: 0; background: none; color: var(--teal-ink); cursor: pointer; padding: 4px; }
	.row { display: flex; align-items: flex-end; gap: 12px; margin-top: 16px; }
	.row :global(> :first-child) { flex: 1; }
	.buttons { display: flex; gap: 8px; padding-bottom: 22px; }
	@media (max-width: 760px) { .row { flex-direction: column; align-items: stretch; } .buttons { padding-bottom: 0; } }
</style>
