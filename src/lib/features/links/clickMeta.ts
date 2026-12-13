import type { Click } from './types.ts';

/** Présentation des métadonnées d'un clic (journal, export). Fonctions pures, sans état. */

export const NETWORK_LABEL: Record<string, string> = {
	isp: 'Home / office',
	mobile: 'Mobile network',
	hosting: 'Data center',
	proxy: 'VPN / proxy'
};

/** Ligne principale et ligne secondaire d'une cellule du journal. */
export type TwoLines = { main: string; sub: string | null };

export const place = (c: Click): TwoLines => ({
	main: [c.city, c.country].filter(Boolean).join(', ') || '—',
	sub: c.region && c.region !== c.city ? c.region : null
});

export const device = (c: Click): TwoLines => ({
	main: c.deviceModel ?? c.device ?? '—',
	sub:
		[
			c.browser && (c.browserVersion ? `${c.browser} ${c.browserVersion}` : c.browser),
			c.os && (c.osVersion ? `${c.os} ${c.osVersion}` : c.os)
		]
			.filter(Boolean)
			.join(' · ') || null
});

export const network = (c: Click) => c.asOrg ?? (c.network ? NETWORK_LABEL[c.network] : null) ?? '—';

export const source = (c: Click) =>
	c.utmSource ? [c.utmSource, c.utmMedium, c.utmCampaign].filter(Boolean).join(' / ') : (c.refererHost ?? 'Direct');
