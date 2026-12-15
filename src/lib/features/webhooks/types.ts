import type { ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type DeliveryPage = ApiResponse<'/api/webhooks/deliveries', 'get'>;
export type Delivery = DeliveryPage['items'][number];
export type DeliveryStatus = Delivery['status'];
export type DeliveryQuery = ApiQuery<'/api/webhooks/deliveries', 'get'>;
export type Reliability = ApiResponse<'/api/webhooks/reliability', 'get'>;
