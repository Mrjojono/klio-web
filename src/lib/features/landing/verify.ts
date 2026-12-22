/** Page publique de vérification d'un lien, à partir de son code ou de son URL courte. */
export function verifyPath(input: string): string | null {
	const code = input.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop() ?? '';
	return /^[A-Za-z0-9_-]{3,64}$/.test(code) ? `/verify/${code}` : null;
}
