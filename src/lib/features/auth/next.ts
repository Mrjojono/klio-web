/**
 * Page où revenir après connexion : seulement un chemin local (pas de redirection ouverte).
 * L'URL est résolue comme le ferait le navigateur : `//x`, `/\x` ou `/<tab>/x` sortent du site.
 */
export function nextPath(url: { searchParams: { get(name: string): string | null } }): string {
	const next = url.searchParams.get('next');
	if (!next?.startsWith('/')) return '/';
	const base = 'http://local.invalid';
	const target = URL.canParse(next, base) ? new URL(next, base) : null;
	return target?.origin === base ? target.pathname + target.search + target.hash : '/';
}
