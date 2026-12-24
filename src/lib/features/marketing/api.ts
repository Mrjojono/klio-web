import { browserZone } from '#lib/utils/timeZone.ts';
import { api, unwrap } from '#lib/api/client.ts';
import type { CampaignStatsQuery, MarketingCampaignInput, MarketingCampaignPatch } from './types.ts';

const byId = (id: string) => ({ params: { path: { id } } });

export const listMarketingCampaigns = (query: { q?: string; cursor?: string; limit?: number } = {}) =>
	unwrap(api.GET('/api/marketing-campaigns', { params: { query: query as never } }));

export const getMarketingCampaign = (id: string) => unwrap(api.GET('/api/marketing-campaigns/{id}', byId(id)));

export const createMarketingCampaign = (body: MarketingCampaignInput) => unwrap(api.POST('/api/marketing-campaigns', { body }));

export const updateMarketingCampaign = (id: string, body: MarketingCampaignPatch) =>
	unwrap(api.PATCH('/api/marketing-campaigns/{id}', { ...byId(id), body }));

export const deleteMarketingCampaign = (id: string) => unwrap(api.DELETE('/api/marketing-campaigns/{id}', byId(id)));

export const changeCampaignLinks = (id: string, change: { add?: string[]; remove?: string[] }) =>
	unwrap(api.POST('/api/marketing-campaigns/{id}/links', { ...byId(id), body: change }));

export const getCampaignStats = (id: string, query: Partial<CampaignStatsQuery> = {}) =>
	unwrap(api.GET('/api/marketing-campaigns/{id}/stats', { params: { path: { id }, query: { tz: browserZone(), ...query } as CampaignStatsQuery } }));

export const compareCampaigns = (ids: string[], query: Partial<CampaignStatsQuery> = {}) =>
	unwrap(api.GET('/api/marketing-campaigns/compare', { params: { query: { tz: browserZone(), ...query, ids: ids.join(',') } as never } }));
