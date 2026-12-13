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
export type DeliveryPage = ApiResponse<'/api/links/{ref}/webhook/deliveries', 'get'>;
export type Delivery = DeliveryPage['items'][number];
export type ConversionPage = ApiResponse<'/api/links/{ref}/conversions', 'get'>;
export type Conversion = ConversionPage['items'][number];
export type BulkInput = ApiBody<'/api/links/bulk', 'post'>;
export type BulkResult = ApiResponse<'/api/links/bulk', 'post', 207>['results'][number];
