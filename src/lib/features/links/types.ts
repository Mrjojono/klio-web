import type { ApiBody, ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type Link = ApiResponse<'/api/links/{ref}', 'get'>;
export type LinkStatus = Link['status'];
export type LinkPage = ApiResponse<'/api/links', 'get'>;
export type LinkQuery = ApiQuery<'/api/links', 'get'>;
export type CreateLinkInput = ApiBody<'/api/links', 'post'>;
export type UpdateLinkInput = ApiBody<'/api/links/{ref}', 'patch'>;
export type LinkStats = ApiResponse<'/api/links/{ref}/stats', 'get'>;
export type StatsQuery = ApiQuery<'/api/links/{ref}/stats', 'get'>;
export type ClickPage = ApiResponse<'/api/links/{ref}/clicks', 'get'>;
export type Click = ClickPage['items'][number];
