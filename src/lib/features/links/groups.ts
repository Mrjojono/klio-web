import { api, unwrap } from '#lib/api/client.ts';
import type { ApiQuery, ApiResponse } from '#lib/api/types.ts';
import { withWorkspace } from '#lib/api/workspace.ts';
import { listAudit } from '#lib/features/audit/api.ts';

/** Dossiers de liens (un lien est dans un dossier au plus). */
export type Folder = ApiResponse<'/api/folders', 'get'>['items'][number];

export const listFolders = () => unwrap(api.GET('/api/folders')).then((r) => r.items);
export const createFolder = (name: string) => unwrap(api.POST('/api/folders', { body: { name } }));
export const renameFolder = (id: string, name: string) =>
	unwrap(api.PATCH('/api/folders/{id}', { params: { path: { id } }, body: { name } }));
export const deleteFolder = (id: string) => unwrap(api.DELETE('/api/folders/{id}', { params: { path: { id } } }));

/** Campagnes marketing d'un lien. */
export const linkCampaigns = (ref: string) =>
	unwrap(api.GET('/api/links/{ref}/marketing-campaigns', { params: { path: { ref } } })).then((r) => r.items);

/** Historique d'un lien : entrées du journal d'audit dont il est le sujet. */
export const linkHistory = (linkId: string, cursor?: string) => listAudit({ subjectId: linkId, cursor });

type ExportQuery = ApiQuery<'/api/links/export.csv', 'get'>;

/** Export CSV avec les filtres de la liste : lien direct, le cookie de session suffit. */
export function linksCsvUrl(query: Partial<ExportQuery>) {
	const params = new URLSearchParams();
	for (const [k, v] of Object.entries(query)) if (v) params.set(k, String(v));
	const qs = params.toString();
	return withWorkspace(`/api/links/export.csv${qs ? `?${qs}` : ''}`);
}
