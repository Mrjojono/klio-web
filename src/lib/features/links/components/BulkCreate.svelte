<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import Select from '#lib/ui/Select.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { plural } from '#lib/utils/format.ts';
	import { resource } from '#lib/utils/resource.svelte.ts';
	import { createLinksBulk } from '../api.ts';
	import { BULK_MAX, IMPORT_MAX, parseBulk, parseCsv, resultsCsv, toBulkInput, type BulkLine } from '../bulk.ts';
	import { listFolders } from '../groups.ts';

	let text = $state('');
	let file = $state<{ name: string; links: BulkLine[]; ignored: number[]; error?: string } | null>(null);
	let folderId = $state('');
	const folders = resource(listFolders);
	const folderOptions = $derived([{ value: '', label: 'No folder' }, ...(folders.data ?? []).map((f) => ({ value: f.id, label: f.name }))]);

	// Source : le fichier CSV s'il y en a un, sinon la zone de texte.
	const parsed = $derived(file ?? parseBulk(text));
	const max = $derived(file ? IMPORT_MAX : BULK_MAX);
	type Row = { line: number; targetUrl: string; shortUrl?: string; code?: string; error?: string };
	let rows = $state<Row[]>([]);
	let progress = $state(0);

	// Lots de BULK_MAX liens, l'un après l'autre : un import de 1 000 liens fait 10 requêtes.
	const create = action(async () => {
		rows = [];
		progress = 0;
		const all = parsed.links;
		for (let start = 0; start < all.length; start += BULK_MAX) {
			const batch = all.slice(start, start + BULK_MAX);
			const { results } = await createLinksBulk(toBulkInput(batch, folderId || undefined));
			rows = [
				...rows,
				...results.map((r) => {
					const src = batch[r.index]!;
					return { line: src.line, targetUrl: src.targetUrl, shortUrl: r.link?.shortUrl, code: r.link?.code, error: r.error?.message };
				})
			];
			progress = Math.min(all.length, start + BULK_MAX);
		}
	});

	const created = $derived(rows.filter((r) => r.shortUrl).length);
	const csvHref = $derived(rows.length ? `data:text/csv;charset=utf-8,${encodeURIComponent(resultsCsv(rows))}` : '');

	async function pick(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const f = input.files?.[0];
		input.value = '';
		if (!f) return;
		file = { name: f.name, ...parseCsv(await f.text()) };
		rows = [];
	}

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (parsed.links.length && parsed.links.length <= max) create.run();
	}
</script>

<Card>
	<form onsubmit={submit}>
		{#if file}
			<div class="file">
				<Icon name="download" size={16} />
				<span><strong>{file.name}</strong> · {plural(file.links.length, 'link')} found</span>
				<Button variant="secondary" size="sm" onclick={() => (file = null)}>Remove</Button>
			</div>
			{#if file.error}<Notice title="Could not read this file">{file.error}</Notice>{/if}
		{:else}
			<TextArea
				label="Destination URLs"
				mono
				rows={10}
				placeholder={'https://example.com/spring-sale\nhttps://example.com/winter, winter26'}
				hint="One per line, up to {BULK_MAX}. Add a comma and an alias to choose the short code."
				bind:value={text}
			/>
		{/if}
		<div class="row">
			<label class="upload">
				<input type="file" accept=".csv,text/csv" onchange={pick} />
				<span>Import a CSV file</span>
			</label>
			<span class="muted hint">Columns: url (required), alias, title, tags (separated by |). A Klio export can be imported as is. Up to {IMPORT_MAX.toLocaleString('en')} links.</span>
		</div>
		{#if (folders.data?.length ?? 0) > 0}
			<div class="folder"><Select label="Folder" full options={folderOptions} bind:value={folderId} /></div>
		{/if}
		<p class="count muted">
			{plural(parsed.links.length, 'link')} ready{#if parsed.ignored.length}{" · "}{plural(parsed.ignored.length, 'line')} ignored (no http(s) URL): {parsed.ignored.slice(0, 10).join(', ')}{parsed.ignored.length > 10 ? '…' : ''}{/if}
		</p>
		{#if parsed.links.length > max}<Notice title="Too many links">Split the list: {max} links at most.</Notice>{/if}
		{#if create.error}<Notice title="Could not create the links">{create.error.message}{progress ? ` (after ${progress} links)` : ''}</Notice>{/if}
		<div>
			<Button type="submit" loading={create.pending} disabled={!parsed.links.length || parsed.links.length > max}>
				{create.pending && parsed.links.length > BULK_MAX ? `Creating… ${progress} / ${parsed.links.length}` : `Create ${plural(parsed.links.length, 'link')}`}
			</Button>
		</div>
	</form>
</Card>

{#if rows.length}
	<Card title="{created} of {rows.length} created" padded={false}>
		{#snippet actions()}
			<a class="more" href={csvHref} download="klio-links.csv"><Icon name="download" size={14} /> Download CSV</a>
		{/snippet}
		<div class="results">
			<table class="table">
				<thead><tr><th>Line</th><th>Destination</th><th>Short link</th><th></th></tr></thead>
				<tbody>
					{#each rows as r (r.line)}
						<tr>
							<td class="muted">{r.line}</td>
							<td class="ellipsis">{r.targetUrl}</td>
							<td>{#if r.code}<a class="mono" href="/links/{r.code}">{r.shortUrl}</a>{:else}<span class="err">{r.error}</span>{/if}</td>
							<td>{#if r.code}<Badge tone="teal">Created</Badge>{:else}<Badge tone="red">Failed</Badge>{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Card>
{/if}

<style>
	form { display: flex; flex-direction: column; gap: 12px; }
	.count { margin: 0; font-size: 13px; }
	.err { color: var(--red); font-size: 13px; }
	.more { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); }
	.row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
	.hint { font-size: 12px; }
	.upload { display: inline-flex; cursor: pointer; padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 13px; }
	.upload:hover { background: var(--teal-tint); }
	.upload input { position: absolute; width: 1px; height: 1px; opacity: 0; }
	.upload:focus-within { outline: 2px solid var(--teal); outline-offset: 2px; }
	.file { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); }
	.file span { flex: 1; }
	.folder { max-width: 320px; }
	.results { max-height: 480px; overflow: auto; }
</style>
