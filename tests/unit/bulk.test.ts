import { describe, expect, it } from 'bun:test';
import { csvRows, parseBulk, parseCsv, resultsCsv, toBulkInput } from '#lib/features/links/bulk.ts';

describe('parseBulk', () => {
	it('reads one URL per line, with an optional alias, and reports ignored lines', () => {
		expect(parseBulk('https://a.example\n\nhttps://b.example, promo\nftp://c.example')).toEqual({
			links: [
				{ line: 1, targetUrl: 'https://a.example' },
				{ line: 3, targetUrl: 'https://b.example', alias: 'promo' }
			],
			ignored: [4]
		});
	});
});

describe('CSV import', () => {
	it('handles quotes, separators and line breaks inside cells', () => {
		expect(csvRows('a,b\r\n"x, ""y""","1\n2"\r\n')).toEqual([['a', 'b'], ['x, "y"', '1\n2']]);
		expect(csvRows('a;b\n1;2')).toEqual([['a', 'b'], ['1', '2']]);
	});

	it('imports a Klio export as is', () => {
		const file = "\uFEFFcode,shortUrl,targetUrl,title,tags,folder,status\npromo,https://k.example/promo,https://a.example,'=SUM(1),x|y,Spring,ACTIVE\n";
		expect(parseCsv(file).links).toEqual([{ line: 2, targetUrl: 'https://a.example', alias: 'promo', title: '=SUM(1)', tags: ['x', 'y'] }]);
	});

	it('explains a file without a URL column', () => {
		expect(parseCsv('name,title\na,b').error).toContain('first row');
	});
});

it('toBulkInput leaves empty fields out and sets the folder', () => {
	expect(toBulkInput([{ line: 1, targetUrl: 'https://a.example', tags: [] }], 'f1')).toEqual({ links: [{ targetUrl: 'https://a.example', folderId: 'f1' }] });
});

it('resultsCsv neutralizes spreadsheet formulas', () => {
	expect(resultsCsv([{ targetUrl: 'https://a.example', error: '=1+1, "x"' }])).toBe('destination,short_url,error\nhttps://a.example,,"\'=1+1, ""x"""');
});
