import { randomInt, randomUUID } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

/**
 * Parcours de la console construite (`bun run build`) contre un vrai backend Klio.
 * KLIO_DIR : dépôt du backend. E2E_DATABASE_URL : base réservée à ces tests.
 */
const API_PORT = 3912;
const WEB_PORT = 4180;
const API = `http://127.0.0.1:${API_PORT}`;
const { KLIO_DIR = '../klio', E2E_DATABASE_URL, E2E_REDIS_URL = 'redis://127.0.0.1:6379/5' } = process.env;
if (!E2E_DATABASE_URL) throw new Error('Set E2E_DATABASE_URL to an empty PostgreSQL database kept for these tests.');

// Une IP par exécution : la limite de connexions par IP ne bloque pas les relances locales.
process.env.E2E_CLIENT_IP ??= `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

// Identifiants tirés au hasard à chaque exécution (hérités par les processus de test).
process.env.E2E_RUN ??= Date.now().toString(36);
process.env.E2E_ADMIN_KEY ??= randomUUID();
process.env.E2E_PASSWORD ??= randomUUID();

export default defineConfig({
	testDir: 'tests/e2e',
	testMatch: '*.e2e.ts',
	forbidOnly: !!process.env.CI,
	timeout: 30_000,
	workers: 2,
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: {
		...devices['Desktop Chrome'],
		baseURL: `http://127.0.0.1:${WEB_PORT}`,
		extraHTTPHeaders: { 'x-e2e-ip': process.env.E2E_CLIENT_IP },
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure'
	},
	projects: [
		{ name: 'setup', testMatch: 'setup.e2e.ts' },
		{ name: 'signed out', testMatch: 'public.e2e.ts', dependencies: ['setup'] },
		{ name: 'signed in', testMatch: ['links.e2e.ts', 'viewer.e2e.ts', 'invitations.e2e.ts', 'alerts.e2e.ts', 'analytics.e2e.ts', 'evidence.e2e.ts', 'usability.e2e.ts', 'places.e2e.ts'], dependencies: ['setup'], use: { storageState: 'test-results/session.json' } }
	],
	webServer: [
		{
			command: 'bunx prisma migrate deploy && bun run src/server.ts',
			cwd: KLIO_DIR,
			url: `${API}/health`,
			env: {
				NODE_ENV: 'test',
				PORT: String(API_PORT),
				PUBLIC_BASE_URL: API,
				DATABASE_URL: E2E_DATABASE_URL,
				REDIS_URL: E2E_REDIS_URL,
				ADMIN_API_KEY: process.env.E2E_ADMIN_KEY,
				ALLOW_SIGNUP: 'true',
				CLIENT_IP_HEADER: 'x-e2e-ip',
				TRUST_PROXY: 'true',
				// Aucun appel vers l'extérieur.
				GEO_PROVIDER: 'none',
				THREAT_FEEDS: 'none',
				RESOLVE_REDIRECTS: 'never',
				CLICK_PROTECTION: 'false',
				// Tous les parcours viennent de la même adresse, en moins d'une minute.
				RATE_LIMIT_MAX: '5000'
			}
		},
		{ command: `bunx vite preview --host 127.0.0.1 --port ${WEB_PORT}`, url: `http://127.0.0.1:${WEB_PORT}`, env: { KLIO_API_URL: API } }
	]
});
