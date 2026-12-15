import type { ApiBody, ApiResponse } from '#lib/api/types.ts';

export type SessionStatus = ApiResponse<'/api/auth/session', 'get'>;
export type SessionUser = NonNullable<SessionStatus['user']>;
export type Workspace = SessionStatus['workspaces'][number];
export type Role = Workspace['role'];
export type LoginResult = ApiResponse<'/api/auth/login', 'post'>;
export type SetupInput = ApiBody<'/api/auth/setup', 'post'>;
export type SignupInput = ApiBody<'/api/auth/signup', 'post'>;
export type AcceptInput = ApiBody<'/api/auth/invitations/accept', 'post'>;
