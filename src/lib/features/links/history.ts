import { formatDateTime } from '#lib/utils/format.ts';

/** Lecture des entrées d'historique d'un lien (fiche du lien et rapport de preuves). */
export const TITLE: Record<string, string> = {
	'link.created': 'Created',
	'link.updated': 'Changed',
	'link.deleted': 'Deleted',
	'link.blocked': 'Blocked',
	'link.unblocked': 'Unblocked',
	'policy.changed': 'Protection changed',
	'scan.completed': 'Security scan'
};
export const FIELD: Record<string, string> = {
	targetUrl: 'Destination',
	title: 'Title',
	description: 'Description',
	imageUrl: 'Image',
	tags: 'Tags',
	routing: 'Routing',
	trackConversions: 'Track conversions',
	publicStats: 'Public statistics',
	securityMode: 'Click protection',
	domainHost: 'Domain',
	folderId: 'Folder',
	qrPlaceId: 'QR place',
	expiresAt: 'Expiry',
	maxClicks: 'Max clicks',
	status: 'Status',
	password: 'Password',
	webhookUrl: 'Webhook'
};

export function show(v: unknown): string {
	if (v === null || v === undefined || v === '') return 'none';
	if (Array.isArray(v)) return v.length ? v.join(', ') : 'none';
	if (typeof v === 'object') return 'set';
	if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)) return formatDateTime(v);
	return String(v);
}

export type Payload = { changes?: Record<string, { from: unknown; to: unknown }>; reason?: string; riskScore?: number; byUserId?: string | null; byApiKeyId?: string | null };
export const payload = (raw: unknown) => (raw ?? {}) as Payload;
export const actor = (p: Payload) => (p.byApiKeyId ? 'by an API key' : p.byUserId ? 'by a member' : '');
