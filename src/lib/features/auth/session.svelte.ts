import { goto } from '$app/navigation';
import { api, setUnauthorizedHandler, unwrap } from '#lib/api/client.ts';

type Status = 'unknown' | 'authenticated' | 'anonymous';

/** État de connexion de la console (cookie httpOnly géré par le backend). */
class Session {
	status = $state<Status>('unknown');
	/** Faux si le backend n'a pas d'ADMIN_API_KEY : la connexion n'est pas nécessaire. */
	required = $state(true);

	async refresh() {
		const s = await unwrap(api.GET('/api/auth/session'));
		this.required = s.required;
		this.status = s.authenticated ? 'authenticated' : 'anonymous';
		return this.status;
	}

	async login(apiKey: string) {
		await unwrap(api.POST('/api/auth/login', { body: { apiKey } }));
		this.status = 'authenticated';
	}

	async logout() {
		await unwrap(api.POST('/api/auth/logout'));
		this.status = 'anonymous';
		await goto('/login');
	}
}

export const session = new Session();

setUnauthorizedHandler(() => {
	if (session.status === 'anonymous') return;
	session.status = 'anonymous';
	goto(`/login?next=${encodeURIComponent(location.pathname)}`);
});
