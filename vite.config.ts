import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
	// URL du backend Klio en développement : les appels /api passent par le proxy (même origine,
	// donc le cookie de session SameSite=Strict fonctionne sans CORS).
	const { KLIO_API_URL = 'http://127.0.0.1:3000' } = loadEnv(mode, process.cwd(), 'KLIO_');

	return {
		plugins: [
			tailwindcss(),
			sveltekit({
				compilerOptions: {
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				// Console = application monopage ; en production, servie derrière le même domaine que l'API.
				adapter: adapter({ fallback: '200.html' })
			})
		],
		server: { proxy: { '/api': KLIO_API_URL, '/docs': KLIO_API_URL, '/verify/': KLIO_API_URL } }
	};
});
