import type { ApiBody, ApiResponse } from '#lib/api/types.ts';

export type CampaignPage = ApiResponse<'/api/campaigns', 'get'>;
export type Campaign = CampaignPage['items'][number];
export type CampaignStatus = Campaign['status'];
export type CampaignDetail = ApiResponse<'/api/campaigns/{id}', 'get'>;
export type CampaignInput = ApiBody<'/api/campaigns', 'post'>;
export type TargetInput = ApiBody<'/api/campaigns/{id}/targets', 'post'>['targets'][number];
export type TargetPage = ApiResponse<'/api/campaigns/{id}/targets', 'get'>;
export type Target = TargetPage['items'][number];
