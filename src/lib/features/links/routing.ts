import type { Link, UpdateLinkInput } from './types.ts';

/** Formulaire de routage : conversion entre la configuration de l'API et l'état éditable. */

export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;
export const OSES = [
	{ value: 'ios', label: 'iOS' },
	{ value: 'android', label: 'Android' },
	{ value: 'windows', label: 'Windows' },
	{ value: 'macos', label: 'macOS' },
	{ value: 'linux', label: 'Linux' }
] as const;

export type RuleDraft = { url: string; countries: string; devices: string[]; os: string[] };
export type VariantDraft = { url: string; weight: string };
export type RoutingDraft = { rules: RuleDraft[]; variants: VariantDraft[] };
type Routing = NonNullable<UpdateLinkInput['routing']>;

export function toDraft(routing: Link['routing']): RoutingDraft {
	return {
		rules: (routing?.rules ?? []).map((r) => ({
			url: r.url,
			countries: (r.countries ?? []).join(', '),
			devices: [...(r.devices ?? [])],
			os: [...(r.os ?? [])]
		})),
		variants: (routing?.variants ?? []).map((v) => ({ url: v.url, weight: String(v.weight) }))
	};
}

export const parseCountries = (text: string) =>
	text
		.split(/[\s,;]+/)
		.map((c) => c.trim().toUpperCase())
		.filter(Boolean);

/** Erreur lisible, ou null si le brouillon est valide. */
export function validate(draft: RoutingDraft): string | null {
	for (const [i, r] of draft.rules.entries()) {
		if (!r.url.trim()) return `Rule ${i + 1}: enter a destination URL.`;
		const countries = parseCountries(r.countries);
		if (countries.some((c) => !/^[A-Z]{2}$/.test(c))) return `Rule ${i + 1}: use two-letter country codes (GH, FR, US…).`;
		if (!countries.length && !r.devices.length && !r.os.length) return `Rule ${i + 1}: add at least one condition.`;
	}
	if (draft.variants.length === 1) return 'A/B testing needs at least two variants.';
	for (const [i, v] of draft.variants.entries()) {
		if (!v.url.trim()) return `Variant ${String.fromCharCode(65 + i)}: enter a destination URL.`;
		const w = Number(v.weight);
		if (!Number.isInteger(w) || w < 1 || w > 100) return `Variant ${String.fromCharCode(65 + i)}: weight must be 1 to 100.`;
	}
	return null;
}

export function fromDraft(draft: RoutingDraft): Routing | null {
	const rules = draft.rules.map((r) => {
		const countries = parseCountries(r.countries);
		return {
			url: r.url.trim(),
			...(countries.length ? { countries } : {}),
			...(r.devices.length ? { devices: r.devices as ('mobile' | 'tablet' | 'desktop')[] } : {}),
			...(r.os.length ? { os: r.os } : {})
		};
	});
	const variants = draft.variants.map((v) => ({ url: v.url.trim(), weight: Number(v.weight) }));
	if (!rules.length && !variants.length) return null;
	return { ...(rules.length ? { rules } : {}), ...(variants.length ? { variants } : {}) };
}
