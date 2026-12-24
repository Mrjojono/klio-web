import { api, unwrap } from '#lib/api/client.ts';
import type { SubscribedEvent } from './events.ts';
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

export const listEndpoints = () => unwrap(api.GET('/api/workspace/webhooks'));

export const createEndpoint = (body: { url: string; events: SubscribedEvent[]; enabled: boolean }) =>
	unwrap(api.POST('/api/workspace/webhooks', { body }));

export const updateEndpoint = (id: string, body: { url?: string; events?: SubscribedEvent[]; enabled?: boolean }) =>
	unwrap(api.PATCH('/api/workspace/webhooks/{id}', { params: { path: { id } }, body }));

export const deleteEndpoint = (id: string) => unwrap(api.DELETE('/api/workspace/webhooks/{id}', { params: { path: { id } } }));

export const testEndpoint = (id: string) => unwrap(api.POST('/api/workspace/webhooks/{id}/test', { params: { path: { id } } }));
