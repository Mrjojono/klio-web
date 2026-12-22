import { api, unwrap } from '#lib/api/client.ts';
import type { ApiKeyInput, WorkspaceRole } from './types.ts';

export const createWorkspace = (name: string) => unwrap(api.POST('/api/workspaces', { body: { name } }));

export const renameWorkspace = (name: string) => unwrap(api.PATCH('/api/workspace', { body: { name } }));

export const listMembers = () => unwrap(api.GET('/api/workspace/members'));

export const changeRole = (userId: string, role: WorkspaceRole) =>
	unwrap(api.PATCH('/api/workspace/members/{userId}', { params: { path: { userId } }, body: { role } }));

export const removeMember = (userId: string) =>
	unwrap(api.DELETE('/api/workspace/members/{userId}', { params: { path: { userId } } }));

export const listInvitations = () => unwrap(api.GET('/api/workspace/invitations'));

export const invite = (email: string, role: WorkspaceRole) =>
	unwrap(api.POST('/api/workspace/invitations', { body: { email, role } }));

/** Nouveau lien ; le précédent cesse de marcher. */
export const resendInvitation = (id: string) =>
	unwrap(api.POST('/api/workspace/invitations/{id}/resend', { params: { path: { id } } }));

export const revokeInvitation = (id: string) =>
	unwrap(api.DELETE('/api/workspace/invitations/{id}', { params: { path: { id } } }));

export const listApiKeys = () => unwrap(api.GET('/api/workspace/api-keys'));

export const createApiKey = (body: ApiKeyInput) => unwrap(api.POST('/api/workspace/api-keys', { body }));

export const revokeApiKey = (id: string) =>
	unwrap(api.DELETE('/api/workspace/api-keys/{id}', { params: { path: { id } } }));
