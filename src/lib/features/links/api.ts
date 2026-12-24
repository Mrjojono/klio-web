import { browserZone } from '#lib/utils/timeZone.ts';
import { api, unwrap } from '#lib/api/client.ts';
import { withWorkspace } from '#lib/api/workspace.ts';
import type { BulkInput, BulkResult, CreateLinkInput, LinkQuery, StatsQuery, UpdateLinkInput } from './types.ts';

const path = (ref: string) => ({ params: { path: { ref } } });

export const listLinks = (query: Partial<LinkQuery> = {}) =>
	unwrap(api.GET('/api/links', { params: { query: query as LinkQuery } }));

export const getLink = (ref: string) => unwrap(api.GET('/api/links/{ref}', path(ref)));

export const createLink = (body: CreateLinkInput) => unwrap(api.POST('/api/links', { body }));

export const updateLink = (ref: string, body: UpdateLinkInput) =>
	unwrap(api.PATCH('/api/links/{ref}', { ...path(ref), body }));

export const deleteLink = (ref: string) => unwrap(api.DELETE('/api/links/{ref}', path(ref)));

export const getLinkStats = (ref: string, query: Partial<StatsQuery> = {}) =>
	unwrap(api.GET('/api/links/{ref}/stats', { params: { path: { ref }, query: { tz: browserZone(), ...query } as StatsQuery } }));

export const listClicks = (ref: string, cursor?: string, includeBots = false) =>
	unwrap(api.GET('/api/links/{ref}/clicks', { params: { path: { ref }, query: { cursor, includeBots: String(includeBots) } as never } }));

export const rescanLink = (ref: string) => unwrap(api.POST('/api/links/{ref}/scan', path(ref)));

/** QR code : image publique servie par le backend, sur le domaine des liens courts. */
export const qrUrl = (link: { qrUrl: string }, size = 256) => `${link.qrUrl}?size=${size}`;

/** Export CSV : lien direct, le cookie de session suffit pour un GET. */
export const clicksCsvUrl = (ref: string) => withWorkspace(`/api/links/${encodeURIComponent(ref)}/clicks.csv`);

export const setWebhook = (ref: string, url: string) =>
	unwrap(api.PUT('/api/links/{ref}/webhook', { ...path(ref), body: { url } }));

export const removeWebhook = (ref: string) => unwrap(api.DELETE('/api/links/{ref}/webhook', path(ref)));

export const testWebhook = (ref: string) => unwrap(api.POST('/api/links/{ref}/webhook/test', path(ref)));

export const listDeliveries = (ref: string, cursor?: string) =>
	unwrap(api.GET('/api/links/{ref}/webhook/deliveries', { params: { path: { ref }, query: { cursor } as never } }));

export const redeliver = (ref: string, id: string) =>
	unwrap(api.POST('/api/links/{ref}/webhook/deliveries/{id}/redeliver', { params: { path: { ref, id } } }));

export const listConversions = (ref: string, cursor?: string) =>
	unwrap(api.GET('/api/links/{ref}/conversions', { params: { path: { ref }, query: { cursor } as never } }));

/** Création en masse (100 liens au plus) : réponse 207, un résultat par ligne. */
export const createLinksBulk = (body: BulkInput) =>
	unwrap(api.POST('/api/links/bulk', { body })) as unknown as Promise<{ results: BulkResult[] }>;
