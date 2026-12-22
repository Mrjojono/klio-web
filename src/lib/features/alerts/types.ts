import type { ApiBody, ApiQuery, ApiResponse } from '#lib/api/types.ts';

export type ClickSpike = ApiResponse<'/api/click-spikes', 'get'>['items'][number];
export type ClickSpikeQuery = ApiQuery<'/api/click-spikes', 'get'>;
export type ClickAlertSettings = ApiResponse<'/api/workspace/click-alerts', 'get'>;
export type ClickAlertInput = ApiBody<'/api/workspace/click-alerts', 'put'>;
