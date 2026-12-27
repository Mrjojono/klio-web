import { api, unwrap } from '#lib/api/client.ts';
import type { AcceptInput, SetupInput, SignupInput } from './types.ts';

export const getSession = () => unwrap(api.GET('/api/auth/session'));

export const loginWithPassword = (email: string, password: string) =>
	unwrap(api.POST('/api/auth/login', { body: { email, password } }));

export const loginWithKey = (apiKey: string) => unwrap(api.POST('/api/auth/login', { body: { apiKey } }));

export const setupFirstAccount = (body: SetupInput) => unwrap(api.POST('/api/auth/setup', { body }));

export const signup = (body: SignupInput) => unwrap(api.POST('/api/auth/signup', { body }));

export const acceptInvitation = (body: AcceptInput) => unwrap(api.POST('/api/auth/invitations/accept', { body }));

export const changePassword = (currentPassword: string, newPassword: string) =>
	unwrap(api.POST('/api/auth/password', { body: { currentPassword, newPassword } }));

export const forgotPassword = (email: string) =>
	unwrap(api.POST('/api/auth/password/forgot', { body: { email } }));

export const resetPassword = (token: string, password: string) =>
	unwrap(api.POST('/api/auth/password/reset', { body: { token, password } }));

export const logout = () => unwrap(api.POST('/api/auth/logout'));
