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
