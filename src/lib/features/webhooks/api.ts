import { api, unwrap } from '#lib/api/client.ts';
import type { DeliveryQuery, DeliveryStatus } from './types.ts';

export const listWorkspaceDeliveries = (status: DeliveryStatus | undefined, cursor?: string) =>
	unwrap(api.GET('/api/webhooks/deliveries', { params: { query: { status, cursor } as DeliveryQuery } }));

export const getReliability = (days = 7) =>
	unwrap(api.GET('/api/webhooks/reliability', { params: { query: { days } } }));

/** Relance toutes les livraisons en échec, ou celles de `ids`. */
export const retryFailed = (ids?: string[]) =>
	unwrap(api.POST('/api/webhooks/deliveries/retry-failed', { body: ids ? { ids } : {} }));
