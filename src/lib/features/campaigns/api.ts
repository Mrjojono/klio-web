import { api, unwrap } from '#lib/api/client.ts';
import type { CampaignInput, TargetInput } from './types.ts';

const id = (id: string) => ({ params: { path: { id } } });

export const listCampaigns = (cursor?: string) =>
	unwrap(api.GET('/api/campaigns', { params: { query: { cursor } as never } }));
export const getCampaign = (campaignId: string) => unwrap(api.GET('/api/campaigns/{id}', id(campaignId)));
export const createCampaign = (body: CampaignInput) => unwrap(api.POST('/api/campaigns', { body }));
export const deleteCampaign = (campaignId: string) => unwrap(api.DELETE('/api/campaigns/{id}', id(campaignId)));
export const launchCampaign = (campaignId: string) => unwrap(api.POST('/api/campaigns/{id}/launch', id(campaignId)));
export const endCampaign = (campaignId: string) => unwrap(api.POST('/api/campaigns/{id}/end', id(campaignId)));

export const addTargets = (campaignId: string, targets: TargetInput[]) =>
	unwrap(api.POST('/api/campaigns/{id}/targets', { ...id(campaignId), body: { targets } }));

export const listTargets = (campaignId: string, cursor?: string) =>
	unwrap(api.GET('/api/campaigns/{id}/targets', { params: { path: { id: campaignId }, query: { cursor } as never } }));
