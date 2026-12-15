/**
 * Workspace courant (ADR-005 du backend) : envoyé dans l'en-tête `x-klio-workspace`
 * de chaque appel, et en `?workspace=` pour les URL ouvertes sans fetch (SSE, CSV).
 * Gardé dans localStorage : ce n'est pas un secret, juste une préférence.
 */
const KEY = 'klio.workspace';
let current: string | null = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);

export function currentWorkspace(): string | null {
	return current;
}

export function setCurrentWorkspace(id: string | null) {
	current = id;
	if (typeof localStorage === 'undefined') return;
	if (id) localStorage.setItem(KEY, id);
	else localStorage.removeItem(KEY);
}

/** Ajoute `workspace=` à une URL d'API utilisée sans fetch. */
export function withWorkspace(url: string): string {
	if (!current) return url;
	return `${url}${url.includes('?') ? '&' : '?'}workspace=${encodeURIComponent(current)}`;
}
