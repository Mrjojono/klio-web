import { api, unwrap } from '#lib/api/client.ts';
import type { ApiBody, ApiQuery, ApiResponse } from '#lib/api/types.ts';

/** Lieu où un QR code est posé : sa position est connue, pas déduite d'une adresse IP. */
export type QrPlace = ApiResponse<'/api/qr-places', 'get'>['items'][number];
export type Accuracy = ApiResponse<'/api/qr-places/accuracy', 'get'>;

const byId = (id: string) => ({ params: { path: { id } } });

/** `ids` : identifiants séparés par des virgules. */
export const listPlaces = (query: Partial<ApiQuery<'/api/qr-places', 'get'>> = {}) =>
	unwrap(api.GET('/api/qr-places', { params: { query: query as never } }));
export const createPlace = (body: ApiBody<'/api/qr-places', 'post'>) => unwrap(api.POST('/api/qr-places', { body }));
export const updatePlace = (id: string, body: ApiBody<'/api/qr-places/{id}', 'patch'>) => unwrap(api.PATCH('/api/qr-places/{id}', { ...byId(id), body }));
export const deletePlace = (id: string) => unwrap(api.DELETE('/api/qr-places/{id}', byId(id)));
export const getAccuracy = () => unwrap(api.GET('/api/qr-places/accuracy', { params: { query: {} as never } }));
