/** Suffixe unique : les tests se relancent sur la même base. */
export const run = process.env.E2E_RUN!;
/** Compte créé par setup.e2e.ts pour cette exécution, avec son propre workspace. */
export const ACCOUNT = { name: 'E2E Owner', email: `owner-${run}@e2e.example`, password: process.env.E2E_PASSWORD! };
export const ADMIN_KEY = process.env.E2E_ADMIN_KEY!;
