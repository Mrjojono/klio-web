import type { ApiBody, ApiQuery, ApiResponse } from '#lib/api/types.ts';

/** Campagnes marketing : regroupement de liens pour comparer leurs résultats (≠ campagnes de sensibilisation). */
export type MarketingCampaign = ApiResponse<'/api/marketing-campaigns/{id}', 'get'>;
export type MarketingCampaignPage = ApiResponse<'/api/marketing-campaigns', 'get'>;
export type MarketingCampaignInput = ApiBody<'/api/marketing-campaigns', 'post'>;
export type MarketingCampaignPatch = ApiBody<'/api/marketing-campaigns/{id}', 'patch'>;
export type CampaignStats = ApiResponse<'/api/marketing-campaigns/{id}/stats', 'get'>;
export type CampaignStatsQuery = ApiQuery<'/api/marketing-campaigns/{id}/stats', 'get'>;
export type CampaignComparison = ApiResponse<'/api/marketing-campaigns/compare', 'get'>;
