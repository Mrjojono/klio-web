import { api, unwrap } from '#lib/api/client.ts';
import type {
	AbuseReportQuery,
	PlatformDetectionInput,
	SecurityEventQuery,
	SecurityPolicyInput,
	WorkspaceDetectionInput
} from './types.ts';

export const checkUrl = (url: string, screenshot = false) =>
	unwrap(api.POST('/api/check', { body: { url, screenshot } }));

export const listSecurityEvents = (query: Partial<SecurityEventQuery> = {}) =>
	unwrap(api.GET('/api/security/events', { params: { query: query as SecurityEventQuery } }));

export const getSecuritySummary = (days = 7) =>
	unwrap(api.GET('/api/security/summary', { params: { query: { days } as never } }));

export const listAbuseReports = (query: Partial<AbuseReportQuery> = {}) =>
	unwrap(api.GET('/api/abuse-reports', { params: { query: query as AbuseReportQuery } }));

export const resolveAbuseReport = (id: string, action: 'dismiss' | 'block', note?: string) =>
	unwrap(api.POST('/api/abuse-reports/{id}/resolve', { params: { path: { id } }, body: { action, note } }));

export const getFeeds = () => unwrap(api.GET('/api/security/feeds'));
export const syncFeeds = () => unwrap(api.POST('/api/security/feeds/sync'));

export const getSecurityPolicy = () => unwrap(api.GET('/api/workspace/security-policy'));
export const saveSecurityPolicy = (body: SecurityPolicyInput) =>
	unwrap(api.PUT('/api/workspace/security-policy', { body }));

export const getDetectionRules = () => unwrap(api.GET('/api/workspace/detection-rules'));
export const saveWorkspaceDetection = (body: WorkspaceDetectionInput) =>
	unwrap(api.PUT('/api/workspace/detection-rules', { body }));
export const savePlatformDetection = (body: PlatformDetectionInput) =>
	unwrap(api.PUT('/api/platform/detection-rules', { body }));
