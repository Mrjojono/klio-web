import type { ApiBody, ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type Scan = ApiResponse<'/api/check', 'post'>;
export type Verdict = Scan['verdict'];
export type Signal = Scan['signals'][number];
export type SecurityEventPage = ApiResponse<'/api/security/events', 'get'>;
export type SecurityEvent = SecurityEventPage['items'][number];
export type SecurityAction = SecurityEvent['action'];
export type SecurityEventQuery = ApiQuery<'/api/security/events', 'get'>;
export type SecuritySummary = ApiResponse<'/api/security/summary', 'get'>;
export type AbuseReportPage = ApiResponse<'/api/abuse-reports', 'get'>;
export type AbuseReport = AbuseReportPage['items'][number];
export type AbuseReportQuery = ApiQuery<'/api/abuse-reports', 'get'>;
export type Feed = ApiResponse<'/api/security/feeds', 'get'>['feeds'][number];
export type SecurityPolicy = ApiResponse<'/api/workspace/security-policy', 'get'>;
export type SecurityMode = SecurityPolicy['mode'];
export type SecurityPolicyInput = ApiBody<'/api/workspace/security-policy', 'put'>;

/** Règles de détection (ADR-010) : communes à la plateforme, plus les ajouts du workspace. */
export type DetectionRules = ApiResponse<'/api/workspace/detection-rules', 'get'>;
export type WorkspaceDetectionInput = ApiBody<'/api/workspace/detection-rules', 'put'>;
export type PlatformDetectionInput = ApiBody<'/api/platform/detection-rules', 'put'>;
