import type { ApiBody, ApiResponse } from '#lib/api/types.ts';

export type Member = ApiResponse<'/api/workspace/members', 'get'>['items'][number];
export type Invitation = ApiResponse<'/api/workspace/invitations', 'get'>['items'][number];
export type ApiKey = ApiResponse<'/api/workspace/api-keys', 'get'>['items'][number];
export type ApiKeyInput = ApiBody<'/api/workspace/api-keys', 'post'>;
export type WorkspaceRole = Member['role'];
