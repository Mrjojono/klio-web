import { expect, it } from 'bun:test';
import { formatDelta, formatMoney, formatRelative, fromLocalInput, plural, shortUrl, toLocalInput } from '#lib/utils/format.ts';

it('formats numbers, money and URLs', () => {
	expect(plural(1, 'click')).toBe('1 click');
	expect(plural(1200, 'click')).toBe('1,200 clicks');
	expect(formatMoney(1250, 'EUR')).toBe('€12.50');
	expect(shortUrl('https://www.example.com/a/')).toBe('example.com/a');
	expect(formatDelta(150, 100)).toBe('+50%');
	expect(formatDelta(5, 0)).toBeNull();
});

it('formats dates relative to now', () => {
	const now = Date.parse('2026-01-01T12:00:00Z');
	expect(formatRelative('2026-01-01T11:58:00Z', now)).toBe('2 minutes ago');
	expect(formatRelative('2026-01-01T11:59:50Z', now)).toBe('just now');
	expect(formatRelative(null)).toBe('—');
});

it('date fields survive a round trip in local time', () => {
	expect(fromLocalInput(toLocalInput('2026-03-01T10:30:00.000Z'))).toBe('2026-03-01T10:30:00.000Z');
	expect(fromLocalInput('')).toBeNull();
});

it('uses the decimals of each currency', () => {
	const digits = (s: string) => s.replace(/[^\d.,]/g, '');
	expect(digits(formatMoney(5000, 'XOF'))).toBe('5,000');
	expect(digits(formatMoney(5000, 'JPY'))).toBe('5,000');
	expect(digits(formatMoney(5000, 'KWD'))).toBe('5.000');
	expect(formatMoney(1250, null)).toBe('12.50');
});
