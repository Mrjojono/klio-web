import type { BulkInput } from './types.ts';

/** Création en masse : une ligne = « URL » ou « URL, alias » ; ou un fichier CSV avec en-tête. */

export type BulkLine = { line: number; targetUrl: string; alias?: string; title?: string; tags?: string[] };
/** Liens par requête (limite de l'API) : un import plus long part en plusieurs lots. */
export const BULK_MAX = 100;
/** Liens par import CSV. */
export const IMPORT_MAX = 5_000;

const isHttp = (url: string) => {
	try {
		const u = new URL(url);
		return u.protocol === 'http:' || u.protocol === 'https:';
	} catch {
		return false;
	}
};

export function parseBulk(text: string): { links: BulkLine[]; ignored: number[] } {
	const links: BulkLine[] = [];
	const ignored: number[] = [];
	text.split('\n').forEach((raw, i) => {
		const line = raw.trim();
		if (!line) return;
		const [url = '', alias] = line.split(/[,;\t]/).map((p) => p.trim());
		if (isHttp(url)) links.push({ line: i + 1, targetUrl: url, ...(alias ? { alias } : {}) });
		else ignored.push(i + 1);
	});
	return { links, ignored };
}

/** Lignes d'un CSV (RFC 4180 : guillemets, virgules et retours à la ligne dans les cellules). */
export function csvRows(text: string): string[][] {
	const rows: string[][] = [];
	let row: string[] = [];
	let cell = '';
	let quoted = false;
	const sep = (text.split('\n', 1)[0] ?? '').includes(';') && !(text.split('\n', 1)[0] ?? '').includes(',') ? ';' : ',';
	for (let i = 0; i < text.length; i++) {
		const ch = text[i]!;
		if (quoted) {
			if (ch === '"' && text[i + 1] === '"') (cell += '"'), i++;
			else if (ch === '"') quoted = false;
			else cell += ch;
		} else if (ch === '"') quoted = true;
		else if (ch === sep) row.push(cell), (cell = '');
		else if (ch === '\n' || ch === '\r') {
			if (ch === '\r' && text[i + 1] === '\n') i++;
			row.push(cell), rows.push(row), (row = []), (cell = '');
		} else cell += ch;
	}
	if (cell || row.length) row.push(cell), rows.push(row);
	return rows.filter((r) => r.some((c) => c.trim()));
}

/** Colonnes reconnues (en-tête, casse ignorée). L'export de Klio se réimporte tel quel. */
const COLUMNS: Record<string, keyof Omit<BulkLine, 'line'>> = {
	url: 'targetUrl',
	targeturl: 'targetUrl',
	destination: 'targetUrl',
	alias: 'alias',
	code: 'alias',
	title: 'title',
	tags: 'tags'
};

export function parseCsv(text: string): { links: BulkLine[]; ignored: number[]; error?: string } {
	const [header, ...rows] = csvRows(text.replace(/^﻿/, ''));
	const index = (header ?? []).map((h) => COLUMNS[h.trim().toLowerCase().replace(/[_\s-]/g, '')]);
	if (!index.includes('targetUrl')) return { links: [], ignored: [], error: 'The first row must name the columns, with one called url, targetUrl or destination.' };
	const links: BulkLine[] = [];
	const ignored: number[] = [];
	rows.forEach((cells, i) => {
		const line: BulkLine = { line: i + 2, targetUrl: '' };
		index.forEach((field, col) => {
			const value = (cells[col] ?? '').trim().replace(/^'(?=[=+\-@])/, '');
			if (!field || !value) return;
			if (field === 'tags') line.tags = value.split(/[|,]/).map((t) => t.trim()).filter(Boolean);
			else line[field] = value;
		});
		if (isHttp(line.targetUrl)) links.push(line);
		else ignored.push(line.line);
	});
	return { links, ignored };
}

export const toBulkInput = (links: BulkLine[], folderId?: string): BulkInput => ({
	links: links.map(({ targetUrl, alias, title, tags }) => ({
		targetUrl,
		...(alias ? { alias } : {}),
		...(title ? { title } : {}),
		...(tags?.length ? { tags } : {}),
		...(folderId ? { folderId } : {})
	}))
});

/** CSV des résultats (ligne, URL, lien court, erreur), échappé et sans formules. */
export function resultsCsv(rows: { targetUrl: string; shortUrl?: string; error?: string }[]): string {
	const cell = (v = '') => {
		const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
		return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	return ['destination,short_url,error', ...rows.map((r) => [r.targetUrl, r.shortUrl, r.error].map(cell).join(','))].join('\n');
}
