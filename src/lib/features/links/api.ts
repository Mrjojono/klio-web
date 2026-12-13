import { api, unwrap } from '#lib/api/client.ts';
import type { CreateLinkInput, LinkQuery, StatsQuery, UpdateLinkInput } from './types.ts';

const path = (ref: string) => ({ params: { path: { ref } } });

export const listLinks = (query: Partial<LinkQuery> = {}) =>
	unwrap(api.GET('/api/links', { params: { query: query as LinkQuery } }));

export const getLink = (ref: string) => unwrap(api.GET('/api/links/{ref}', path(ref)));

export const createLink = (body: CreateLinkInput) => unwrap(api.POST('/api/links', { body }));

export const updateLink = (ref: string, body: UpdateLinkInput) =>
	unwrap(api.PATCH('/api/links/{ref}', { ...path(ref), body }));

export const deleteLink = (ref: string) => unwrap(api.DELETE('/api/links/{ref}', path(ref)));

export const getLinkStats = (ref: string, query: Partial<StatsQuery> = {}) =>
	unwrap(api.GET('/api/links/{ref}/stats', { params: { path: { ref }, query: query as StatsQuery } }));

export const listClicks = (ref: string, cursor?: string) =>
	unwrap(api.GET('/api/links/{ref}/clicks', { params: { path: { ref }, query: { cursor } as never } }));

export const rescanLink = (ref: string) => unwrap(api.POST('/api/links/{ref}/scan', path(ref)));

/** QR code : image publique servie par le backend, sur le domaine des liens courts. */
export const qrUrl = (link: { shortUrl: string }, size = 256) => `${link.shortUrl}/qr?size=${size}`;
