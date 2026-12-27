import { goto } from '$app/navigation';
import { setUnauthorizedHandler } from '#lib/api/client.ts';
import { currentWorkspace, setCurrentWorkspace } from '#lib/api/workspace.ts';
import * as auth from './api.ts';
import type { LoginResult, SessionStatus, SessionUser, Workspace } from './types.ts';

type Status = 'unknown' | 'authenticated' | 'anonymous';

/** État de connexion de la console (cookie httpOnly géré par le backend) et workspace courant. */
class Session {
	status = $state<Status>('unknown');
	/** Faux en mode ouvert (ni ADMIN_API_KEY ni compte sur le backend). */
	required = $state(true);
	setupRequired = $state(false);
	setupNeedsAdminKey = $state(false);
	signupEnabled = $state(false);
	passwordResetEnabled = $state(false);
	user = $state<SessionUser | null>(null);
	superAdmin = $state(false);
	method = $state<SessionStatus['method']>(null);
	workspaces = $state<Workspace[]>([]);
	workspaceId = $state<string | null>(currentWorkspace());

	/** Workspace ouvert ; le premier de la liste si l'ancien choix n'existe plus. */
	get workspace(): Workspace | null {
		return this.workspaces.find((w) => w.id === this.workspaceId) ?? this.workspaces[0] ?? null;
	}

	get role() {
		return this.workspace?.role ?? null;
	}

	/** Faux pour un VIEWER : la console masque les actions que le backend lui refuse. */
	get canEdit() {
		return this.role !== 'VIEWER';
	}

	async refresh() {
		const s = await auth.getSession();
		this.required = s.required;
		this.setupRequired = s.setupRequired;
		this.setupNeedsAdminKey = s.setupNeedsAdminKey;
		this.signupEnabled = s.signupEnabled;
		this.passwordResetEnabled = s.passwordResetEnabled;
		this.user = s.user;
		this.superAdmin = s.superAdmin;
		this.method = s.method;
		this.workspaces = s.workspaces;
		this.status = s.authenticated ? 'authenticated' : 'anonymous';
		this.select(this.workspace?.id ?? null);
		return this.status;
	}

	/** Après connexion, inscription ou invitation : ouvre le workspace indiqué, s'il y en a un. */
	async opened(result: LoginResult) {
		if (result.workspaceId) this.select(result.workspaceId);
		await this.refresh();
	}

	async loginWithPassword(email: string, password: string) {
		await this.opened(await auth.loginWithPassword(email, password));
	}

	async loginWithKey(apiKey: string) {
		await this.opened(await auth.loginWithKey(apiKey));
	}

	/** Change de workspace et recharge la console : aucune donnée de l'ancien ne reste affichée. */
	switchTo(id: string) {
		this.select(id);
		location.assign('/dashboard');
	}

	async logout() {
		await auth.logout();
		this.status = 'anonymous';
		this.user = null;
		this.workspaces = [];
		await goto('/login');
	}

	private select(id: string | null) {
		this.workspaceId = id;
		setCurrentWorkspace(id);
	}
}

export const session = new Session();

setUnauthorizedHandler(() => {
	if (session.status === 'anonymous') return;
	session.status = 'anonymous';
	goto(`/login?next=${encodeURIComponent(location.pathname)}`);
});
