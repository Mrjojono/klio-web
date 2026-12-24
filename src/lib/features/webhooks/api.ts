import { api, unwrap } from '#lib/api/client.ts';
import type { DeliveryQuery, DeliveryStatus } from './types.ts';

export const listWorkspaceDeliveries = (status: DeliveryStatus | undefined, cursor?: string) =>
	unwrap(api.GET('/api/webhooks/deliveries', { params: { query: { status, cursor } as DeliveryQuery } }));

export const getReliability = (days = 7) =>
	unwrap(api.GET('/api/webhooks/reliability', { params: { query: { days } } }));

/** Relance toutes les livraisons en échec, ou celles de `ids`. */
export const retryFailed = (ids?: string[]) =>
	unwrap(api.POST('/api/webhooks/deliveries/retry-failed', { body: ids ? { ids } : {} }));

export const listOutages = () => unwrap(api.GET('/api/webhooks/outages'));

export const getWebhookAlerts = () => unwrap(api.GET('/api/workspace/webhook-alerts'));

export const saveWebhookAlerts = (body: { enabled: boolean; threshold: number; emailAdmins: boolean }) =>
	unwrap(api.PUT('/api/workspace/webhook-alerts', { body }));
