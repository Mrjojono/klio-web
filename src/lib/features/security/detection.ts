/**
 * Édition des règles de détection en texte : une entrée par ligne. Les listes elles-mêmes
 * viennent de l'API (ADR-010) ; la console ne les connaît pas.
 */

export type ParseResult<T> = { value: T; errors: string[] };

/** Liste simple : une entrée par ligne (ou séparée par des virgules), minuscules. */
export const listToText = (list: string[]) => list.join('\n');
export const textToList = (text: string) => [
	...new Set(
		text
			.split(/[\n,]+/)
			.map((s) => s.trim().toLowerCase().replace(/^\./, ''))
			.filter(Boolean)
	)
];

/** Fragments de noms d'opérateurs : lignes telles quelles (une espace finale peut compter). */
export const textToLines = (text: string) => [
	...new Set(
		text
			.split('\n')
			.map((s) => s.toLowerCase())
			.filter((s) => s.trim())
	)
];

/** Marques : « mot: domaine1, domaine2 ». */
export const brandsToText = (brands: Record<string, string[]>) =>
	Object.entries(brands)
		.map(([word, domains]) => `${word}: ${domains.join(', ')}`)
		.join('\n');

export function textToBrands(text: string): ParseResult<Record<string, string[]>> {
	const value: Record<string, string[]> = {};
	const errors: string[] = [];
	text.split('\n').forEach((raw, i) => {
		const line = raw.trim();
		if (!line) return;
		const [word, rest] = line.split(/:(.*)/s);
		const domains = (rest ?? '')
			.split(/[\s,]+/)
			.map((d) => d.trim().toLowerCase())
			.filter(Boolean);
		if (!word?.trim() || !domains.length) {
			errors.push(`Line ${i + 1}: write "word: official-domain.com"`);
			return;
		}
		value[word.trim().toLowerCase()] = domains;
	});
	return { value, errors };
}

/** Caractères trompeurs : « а = a ». */
export const confusablesToText = (map: Record<string, string>) =>
	Object.entries(map)
		.map(([from, to]) => `${from} = ${to}`)
		.join('\n');

export function textToConfusables(text: string): ParseResult<Record<string, string>> {
	const value: Record<string, string> = {};
	const errors: string[] = [];
	text.split('\n').forEach((raw, i) => {
		if (!raw.trim()) return;
		const m = raw.match(/^\s*(\S{1,2})\s*=\s*(\S{1,4})\s*$/u);
		if (!m) {
			errors.push(`Line ${i + 1}: write "character = letter"`);
			return;
		}
		value[m[1]!] = m[2]!;
	});
	return { value, errors };
}

/** Libellé lisible d'un code d'indice ou de seuil (brand_impersonation, newDomainDays). */
const ACRONYMS: Record<string, string> = { tld: 'TLD', idn: 'IDN', ip: 'IP', url: 'URL', tls: 'TLS', urlhaus: 'URLhaus' };

export function humanize(code: string): string {
	const words = code
		.replace(/_/g, ' ')
		.replace(/([a-z])([A-Z])/g, '$1 $2')
		.toLowerCase()
		.split(' ')
		.map((w) => ACRONYMS[w] ?? w);
	const text = words.join(' ');
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Nombre entier saisi, ou null si le champ est vide. */
export function toInt(input: string | number | null | undefined): number | null {
	const t = String(input ?? '').trim();
	if (!t) return null;
	const n = Number(t);
	return Number.isInteger(n) ? n : NaN;
}
