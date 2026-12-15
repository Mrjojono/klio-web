/** Page où revenir après connexion : seulement un chemin local (pas de redirection ouverte). */
export function nextPath(url: { searchParams: { get(name: string): string | null } }): string {
	const next = url.searchParams.get('next');
	return next?.startsWith('/') && !next.startsWith('//') ? next : '/';
}
