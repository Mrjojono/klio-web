# Klio Web

**En ligne** : [klio-web.vercel.app](https://klio-web.vercel.app) · API : [klio-api.onrender.com/docs](https://klio-api.onrender.com/docs) · backend : [Mrjojono/klio](https://github.com/Mrjojono/klio)

Console d'administration de [Klio](https://github.com/Mrjojono/klio) : liens courts, traçage des clics, protection anti-phishing, journal d'audit ancré.
SvelteKit 3 (Svelte 5, runes) + TypeScript, application monopage. Design : « Klio — Quiet Technology » (Claude Design).

## Démarrer

```bash
bun install
cp .env.example .env            # KLIO_API_URL = URL du backend Klio
bun run dev                     # http://127.0.0.1:5173 (/api est relayé vers le backend)
```

Lancer aussi les workers du backend (`bun run dev:all` dans `klio`) : sans eux, pas d'ancrage, de webhooks ni de synchronisation des flux.

**Connexion** (comptes et workspaces, voir le README du backend) :

- Au premier lancement, `/login` propose de créer le premier compte. Il demande l'`ADMIN_API_KEY` du backend quand elle est définie.
- Ensuite, on se connecte par e-mail et mot de passe. Les comptes suivants arrivent par invitation (`/invite?token=…`) ou par `/signup` si le backend a `ALLOW_SIGNUP=true`.
- La clé admin reste acceptée (« Use the admin API key »), pour le secours.
- La session est un cookie `httpOnly` : aucun secret n'est stocké dans le navigateur.
- Le workspace courant est choisi dans la barre latérale. Il est envoyé dans l'en-tête `X-Klio-Workspace` et gardé dans `localStorage` (`klio.workspace`).
- Pages de gestion : membres et invitations (`/settings/members`), clés d'API (`/settings/api-keys`), compte et workspaces (`/settings/account`), politique de protection (`/security/policy`), file des échecs de webhooks (`/webhooks`), domaines personnalisés (`/settings/domains`, choix du domaine à la création et dans les réglages d'un lien).

| Commande | Rôle |
|---|---|
| `bun run api:types` | Régénère `src/lib/api/schema.d.ts` depuis l'OpenAPI du backend (`/docs/json`) |
| `bun run check` | Vérification des types (TypeScript + Svelte) |
| `bun run build` | Site statique dans `build/` (`200.html` sert toutes les routes) |
| `bun run test` | Tests unitaires des fonctions pures (`tests/unit`) |
| `bun run test:e2e` | Parcours navigateur (`tests/e2e`), après `bun run build` |

## Tests

Les parcours navigateur (Playwright) pilotent la console construite contre un vrai backend, lancé depuis `../klio` (ou `KLIO_DIR`). Ils demandent une base PostgreSQL et un Redis réservés aux tests :

```bash
createdb klio_e2e
bunx playwright install chromium-headless-shell
bun run build
E2E_DATABASE_URL=postgresql://127.0.0.1:5432/klio_e2e bun run test:e2e   # E2E_REDIS_URL si Redis n'est pas sur 6379
```

La CI les lance sur chaque pull request, contre la branche `main` du backend. Une page qui dépend d'une nouvelle route se fusionne donc après le backend.

## Structure

```
src/
├─ hooks.client.ts             erreurs inattendues
├─ lib/
│  ├─ api/                     client HTTP (aucun appel réseau ailleurs)
│  │  ├─ schema.d.ts           GÉNÉRÉ, ne jamais modifier
│  │  ├─ client.ts             openapi-fetch + anti-CSRF + 401 → /login, unwrap()
│  │  ├─ errors.ts             ApiError { status, code, message }
│  │  └─ types.ts              ApiResponse / ApiBody / ApiQuery<chemin, méthode>
│  ├─ features/<domaine>/      auth, overview, links, campaigns, security, anchoring, audit, shell
│  │  ├─ api.ts                fonctions d'appel, une par endpoint
│  │  ├─ types.ts              alias de types tirés du schéma
│  │  ├─ *.ts                  libellés, correspondances (statut → teinte…)
│  │  └─ components/           composants propres au domaine
│  ├─ ui/                      design system : Button, TextField, Badge, Card… (sans métier, sans API)
│  ├─ utils/                   hooks Svelte 5 (*.svelte.ts) et fonctions pures
│  │  ├─ resource.svelte.ts    charger des données, rechargées quand leurs dépendances changent
│  │  ├─ paged.svelte.ts       listes paginées par curseur (format de toutes les listes Klio)
│  │  ├─ action.svelte.ts      soumissions : pending, erreur, anti double clic
│  │  ├─ debounced.svelte.ts   recherche sans un appel par frappe
│  │  ├─ clipboard.svelte.ts   copier + « Copied »
│  │  └─ format.ts             nombres, dates, URL, empreintes
│  └─ styles/                  tokens.css (seule source des couleurs) + base.css
└─ routes/
   ├─ login/                   sans habillage
   └─ (app)/                   garde de session (+layout.ts), sans habillage
      ├─ (focus)/              barre du haut + pied de page : création rapide `/` (accueil public `features/landing` sans session)
      └─ (console)/            barre latérale : dashboard, analytics, liens, campagnes, sécurité, ancrage, audit
```

## Règles

1. **Aucun type d'API écrit à la main.** Tout vient de `schema.d.ts` via `ApiResponse<'/api/…', 'get'>`. Si le backend change, `bun run api:types` puis `bun run check` montre ce qui casse.
2. **Sens des dépendances** : `routes → features → ui / utils / api`. `ui/` n'importe jamais `features/`, et aucun composant n'appelle `fetch` : il passe par `features/*/api.ts`.
3. **Pages fines** : une page assemble des composants et des hooks. La logique va dans `features/`.
4. **Petits fichiers** : un composant fait une chose. Au-delà de ~150 lignes, on découpe.
5. **Couleurs** : uniquement les variables de `tokens.css`. Les états utilisent les teintes `Tone` (`teal`, `linen`, `rose`, `red`, `stone`).
6. **Imports** : alias `#lib/…` avec l'extension (`#lib/utils/format.ts`, `#lib/utils/paged.svelte.ts`). SvelteKit 3 utilise les « subpath imports » de Node.
7. **Nouvelle page** : `routes/(app)/(console)/<page>/+page.svelte` et une entrée dans `features/shell/nav.ts`. Un écran sans barre latérale va dans `(focus)/`. Une page publique sans session (vérification…) se crée hors de `(app)/`, et si besoin un dossier `features/<domaine>/`.
8. **Composants de formulaire** : shadcn-svelte (bits-ui + Tailwind 4), générés dans `src/lib/components/ui/` par `bunx shadcn-svelte@latest add <nom>`. Les pages n'importent pas ces composants directement : elles passent par les enveloppes Klio de `ui/` (`TextField`, `Select`, `Checkbox`, `TextArea`, `Button`), qui ajoutent libellé, aide et erreur. Le thème shadcn (`styles/app.css`) pointe vers `tokens.css`. `base.css` est dans la couche CSS `base`, donc les classes Tailwind passent devant.
9. **Largeur** : dans la console, les formulaires prennent toute la largeur de leur carte ou de la page. Seuls la connexion et la création rapide restent centrées.

## Production

La console est un site statique. Recommandé : un sous-domaine dédié (`app.klio.example`) qui sert `build/` et relaie `/api` vers le backend. Ainsi, le cookie de session reste sur la même origine (`SameSite=Strict`, sans CORS), et les liens courts restent sur leur propre domaine.

```nginx
location /api/ { proxy_pass http://klio-backend:3000; }
location /docs { proxy_pass http://klio-backend:3000; }
location /verify/ { proxy_pass http://klio-backend:3000; }
location /     { try_files $uri /200.html; }
```

### Vercel

`vercel.json` est prêt : build `bun run build`, sortie `build/`, `/api`, `/docs` et `/verify/<code>` relayés vers le backend Render, toutes les autres routes servies par `200.html`.

1. Vercel > Add New > Project > `Mrjojono/klio-web`. Aucune variable d'environnement n'est nécessaire, car `KLIO_API_URL` ne sert qu'en développement.
2. Si le service Render ne s'appelle pas `klio-api`, remplacer `https://klio-api.onrender.com` dans `vercel.json`.
3. Ajouter l'URL Vercel (ou ton domaine) comme adresse de la console. Les liens d'invitation sont construits depuis l'origine de la console.

Limites du relais Vercel :

- Vu du backend, les appels de la console viennent des IP de Vercel. La limite par IP (`RATE_LIMIT_MAX`, connexion 10/15 min) s'applique donc par IP Vercel, pas par utilisateur.
- Le flux temps réel (`/api/events`) passe par le relais et peut être coupé au bout du délai de Vercel. La console se reconnecte alors.

Logo : `static/logo.png` (128 px), `favicon.png` et `apple-touch-icon.png`, tirés du logo 512 px du design.
