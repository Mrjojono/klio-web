import { api, unwrap } from '#lib/api/client.ts';
import type { ClickAlertInput, ClickSpikeQuery } from './types.ts';

export const listClickSpikes = (query: Partial<ClickSpikeQuery> = {}) =>
	unwrap(api.GET('/api/click-spikes', { params: { query: query as ClickSpikeQuery } }));

export const reviewClickSpike = (id: string) =>
	unwrap(api.POST('/api/click-spikes/{id}/review', { params: { path: { id } } }));

export const getClickAlerts = () => unwrap(api.GET('/api/workspace/click-alerts'));
export const saveClickAlerts = (body: ClickAlertInput) => unwrap(api.PUT('/api/workspace/click-alerts', { body }));
