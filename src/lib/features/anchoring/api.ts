import { api, unwrap } from '#lib/api/client.ts';

export const listAnchors = (cursor?: string) =>
	unwrap(api.GET('/api/anchors', { params: { query: { cursor } as never } }));

export const runAnchoring = () => unwrap(api.POST('/api/anchors/run'));

/** null : aucun contrat configuré (ancrage en base seulement). */
export async function getRegistry() {
	const registry = await unwrap(api.GET('/api/security/registry'));
	return registry.configured ? registry : null;
}

export const watchRegistry = () => unwrap(api.POST('/api/security/registry/watch'));
