import type { ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type Overview = ApiResponse<'/api/overview', 'get'>;
export type OverviewQuery = ApiQuery<'/api/overview', 'get'>;
export type ConversionRow = ApiResponse<'/api/analytics/conversions', 'get'>['items'][number];
export type TopLink = Overview['topLinks'][number];
