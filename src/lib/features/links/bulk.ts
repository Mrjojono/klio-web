import type { BulkInput } from './types.ts';

/** Création en masse : une ligne = « URL » ou « URL, alias ». */

export type BulkLine = { line: number; targetUrl: string; alias?: string };
export const BULK_MAX = 100;

export function parseBulk(text: string): { links: BulkLine[]; ignored: number[] } {
	const links: BulkLine[] = [];
	const ignored: number[] = [];
	text.split('\n').forEach((raw, i) => {
		const line = raw.trim();
		if (!line) return;
		const [url = '', alias] = line.split(/[,;\t]/).map((p) => p.trim());
		try {
			const u = new URL(url);
			if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
			links.push({ line: i + 1, targetUrl: url, ...(alias ? { alias: alias } : {}) });
		} catch {
			ignored.push(i + 1);
		}
	});
	return { links, ignored };
}

export const toBulkInput = (links: BulkLine[]): BulkInput => ({
	links: links.map(({ targetUrl, alias }) => ({ targetUrl, ...(alias ? { alias } : {}) }))
});

/** CSV des résultats (ligne, URL, lien court, erreur), échappé et sans formules. */
export function resultsCsv(rows: { targetUrl: string; shortUrl?: string; error?: string }[]): string {
	const cell = (v = '') => {
		const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
		return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	return ['destination,short_url,error', ...rows.map((r) => [r.targetUrl, r.shortUrl, r.error].map(cell).join(','))].join('\n');
}
