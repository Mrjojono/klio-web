<script lang="ts">
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Card from '#lib/ui/Card.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Notice from '#lib/ui/Notice.svelte';
	import TextArea from '#lib/ui/TextArea.svelte';
	import { action } from '#lib/utils/action.svelte.ts';
	import { plural } from '#lib/utils/format.ts';
	import { createLinksBulk } from '../api.ts';
	import { BULK_MAX, parseBulk, resultsCsv, toBulkInput } from '../bulk.ts';

	let text = $state('');
	const parsed = $derived(parseBulk(text));
	type Row = { line: number; targetUrl: string; shortUrl?: string; code?: string; error?: string };
	let rows = $state<Row[]>([]);

	const create = action(async () => {
		const { results } = await createLinksBulk(toBulkInput(parsed.links));
		rows = results.map((r) => {
			const src = parsed.links[r.index]!;
			return { line: src.line, targetUrl: src.targetUrl, shortUrl: r.link?.shortUrl, code: r.link?.code, error: r.error?.message };
		});
	});

	const created = $derived(rows.filter((r) => r.shortUrl).length);
	const csvHref = $derived(rows.length ? `data:text/csv;charset=utf-8,${encodeURIComponent(resultsCsv(rows))}` : '');

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (parsed.links.length && parsed.links.length <= BULK_MAX) create.run();
	}
</script>

<Card>
	<form onsubmit={submit}>
		<TextArea
			label="Destination URLs"
			mono
			rows={10}
			placeholder={'https://example.com/spring-sale\nhttps://example.com/winter, winter26'}
			hint="One per line, up to {BULK_MAX}. Add a comma and an alias to choose the short code."
			bind:value={text}
		/>
		<p class="count muted">
			{plural(parsed.links.length, 'link')} ready{#if parsed.ignored.length}{" · "}line {parsed.ignored.join(', ')} ignored (not an http(s) URL){/if}
		</p>
		{#if parsed.links.length > BULK_MAX}<Notice title="Too many links">Split the list: {BULK_MAX} links at most per batch.</Notice>{/if}
		{#if create.error}<Notice title="Could not create the links">{create.error.message}</Notice>{/if}
		<div><Button type="submit" loading={create.pending} disabled={!parsed.links.length || parsed.links.length > BULK_MAX}>Create {plural(parsed.links.length, 'link')}</Button></div>
	</form>
</Card>

{#if rows.length}
	<Card title="{created} of {rows.length} created" padded={false}>
		{#snippet actions()}
			<a class="more" href={csvHref} download="klio-links.csv"><Icon name="download" size={14} /> Download CSV</a>
		{/snippet}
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
	</Card>
{/if}

<style>
	form { display: flex; flex-direction: column; gap: 12px; }
	.count { margin: 0; font-size: 13px; }
	.err { color: var(--red); font-size: 13px; }
	.more { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); }
</style>
