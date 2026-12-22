const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('en');
const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
const relativeFmt = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** 12400 → « 12.4K » */
export const formatCompact = (n: number) => compact.format(n);
export const formatInt = (n: number) => integer.format(n);
export const formatPercent = (ratio: number) => `${(ratio * 100).toFixed(1)}%`;

export const formatDate = (iso: string | null | undefined) => (iso ? dateFmt.format(new Date(iso)) : '—');
export const formatDateTime = (iso: string | null | undefined) =>
	iso ? dateTimeFmt.format(new Date(iso)) : '—';

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 31_536_000],
	['month', 2_592_000],
	['day', 86_400],
	['hour', 3_600],
	['minute', 60]
];

/** « 2 minutes ago », « just now » */
export function formatRelative(iso: string | null | undefined, now = Date.now()) {
	if (!iso) return '—';
	const seconds = (new Date(iso).getTime() - now) / 1000;
	for (const [unit, size] of UNITS) {
		if (Math.abs(seconds) >= size) return relativeFmt.format(Math.round(seconds / size), unit);
	}
	return 'just now';
}

/** https://www.example.com/a?b → example.com/a */
export function shortUrl(url: string, max = 48) {
	const text = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** 0x7f3a…c21e */
export const shortHash = (hash: string, size = 4) =>
	hash.length > size * 2 + 4 ? `${hash.slice(0, size + 2)}…${hash.slice(-size)}` : hash;

/** Variation en % par rapport à la période précédente ; null si rien à comparer. */
export function formatDelta(current: number, previous: number): string | null {
	if (!previous) return null;
	const pct = ((current - previous) / previous) * 100;
	return `${pct >= 0 ? '+' : ''}${pct.toFixed(Math.abs(pct) < 10 ? 1 : 0)}%`;
}

/**
 * Montant dans la plus petite unité de la devise → « €12.50 ». Le nombre de décimales dépend de la
 * devise : 2 pour l'euro, 0 pour le franc CFA ou le yen, 3 pour le dinar koweïtien.
 * Sans devise : « 12.50 ».
 */
export function formatMoney(minor: number, currency: string | null): string {
	if (!currency) return new Intl.NumberFormat('en', { minimumFractionDigits: 2 }).format(minor / 100);
	const format = new Intl.NumberFormat('en', { style: 'currency', currency });
	return format.format(minor / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2));
}

/** Valeur pour <input type="datetime-local"> (heure locale), et l'inverse. */
export const toLocalInput = (iso: string | null | undefined) => {
	if (!iso) return '';
	const d = new Date(iso);
	return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
export const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

/** « 1 visitor », « 3 visitors ». */
export const plural = (n: number, word: string) => `${integer.format(n)} ${word}${n === 1 ? '' : 's'}`;
