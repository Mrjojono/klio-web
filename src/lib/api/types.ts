import type { paths } from './schema.ts';

type Json<R> = R extends { content: { 'application/json': infer J } } ? J : never;

/** Corps JSON d'une réponse, tiré du schéma OpenAPI généré : jamais écrit à la main. */
export type ApiResponse<
	P extends keyof paths,
	M extends keyof paths[P],
	S extends number = 200
> = paths[P][M] extends { responses: infer R } ? (S extends keyof R ? Json<R[S]> : never) : never;

/** Corps JSON attendu par une requête. */
export type ApiBody<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends {
	requestBody?: { content: { 'application/json': infer B } };
}
	? B
	: never;

/** Paramètres de requête (query string). */
export type ApiQuery<P extends keyof paths, M extends keyof paths[P]> = paths[P][M] extends {
	parameters: { query?: infer Q };
}
	? NonNullable<Q>
	: never;
