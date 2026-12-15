import { api, unwrap } from '#lib/api/client.ts';

export const listDomains = () => unwrap(api.GET('/api/domains'));

export const addDomain = (hostname: string, rootRedirectUrl: string | null) =>
	unwrap(api.POST('/api/domains', { body: { hostname, rootRedirectUrl } }));

export const verifyDomain = (id: string) =>
	unwrap(api.POST('/api/domains/{id}/verify', { params: { path: { id } } }));

export const setRootRedirect = (id: string, rootRedirectUrl: string | null) =>
	unwrap(api.PATCH('/api/domains/{id}', { params: { path: { id } }, body: { rootRedirectUrl } }));

export const removeDomain = (id: string) =>
	unwrap(api.DELETE('/api/domains/{id}', { params: { path: { id } } }));

/** Domaines utilisables pour un lien : les vérifiés. */
export const verifiedHostnames = async () => (await listDomains()).items.filter((d) => d.verified).map((d) => d.hostname);
