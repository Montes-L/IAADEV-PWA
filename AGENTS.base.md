## 0. Principes
- **KISS** : la solution la plus simple qui répond au besoin réel et actuel. Rien « pour plus tard » sans besoin daté ; aucune dépendance, couche, abstraction, doc ou outil de plus si l'existant suffit ; toute complexité ajoutée se justifie en 1 ligne (prompt ou commit). Côté utilisateur : le moins d'étapes possible, des valeurs par défaut sensées.
- **Appli générique (commercialisable)** : jamais de code, de migration ni de version dédiés aux données d'un utilisateur ; ses données s'ajustent via l'appli (UI, ou API avec sa session) après un instantané de l'état avant.
- **Source unique** : chaque information vit dans un seul fichier, les autres y renvoient. Aucun compteur (« N tables », « N agents ») ni numéro de version de l'appli en dur hors des fichiers de release (§6) ; `docs:check` le vérifie.
- **Tout dans Git** : rien ne doit exister que dans la mémoire d'un outil (accès prod : `.ops.local.md`, non versionné). Claude Code et Antigravity doivent pouvoir se relayer à tout moment.

## 1. Modes & outils
- **Exécution (défaut)** : 1 seul agent, aucun sous-agent. Ne relire ni `AGENTS.md`, ni `ARCHITECTURE.md`, `PRD.md`, `docs/`. Lire un skill seulement si la zone touchée l'exige : `src/web/` → `mobile-first-pwa` ; IA → `ia-hitl` ; auth, uploads, en-têtes, CI → `securite` ; config, DB, stockage, démarrage → `cloud-run` (+ les skills de l'appli, §7).
- **Conception (sur demande explicite)** : skill `prompt-conception` — challenge d'abord (Claude Code : outil AskUserQuestion ; Antigravity : `/grill-me` intégré), lecture des seuls fichiers impactés + `wc -l`, aucune modification, puis prompt(s) d'exécution avec **le plus petit modèle possible par lot** (`haiku` / Gemini Hydrogen Low ; sinon raison en 1 ligne).
- **Orchestration (plusieurs lots)** : 1 agent par lot, dans l'ordre, au modèle annoncé — Claude Code : sous-agent séquentiel (`model` du lot) ; Antigravity : modèle *Orchestrator*, ou `/swarm` (lancé par l'utilisateur avec les lots et le modèle de chacun), ou 1 conversation par lot. Après chaque lot, l'orchestrateur relit le diff, relance `check` et commite. Le « 1 seul agent » s'applique à l'agent qui exécute un lot.
- **Relais** : `CLAUDE.md` → `AGENTS.md` et `.claude/skills` → `../.agent/skills` (symlinks) ; état du travail = Git ; prod = `.ops.local.md`.

## 2. Architecture & frontières
- `src/shared/contracts/` : schémas Zod & DTO purs (partagés front/back).
- `src/server/shared/` : DB Drizzle, `ports/`, `adapters/`, `errors/`, `http/`. Tout service externe (IA, stockage, OAuth, push, e-mail…) = 1 port + ses adaptateurs, dont un `fake` pour les tests.
- `src/server/modules/<mod>/` : `domain/` pur → `application/` use-cases + ports → `infrastructure/` Drizzle + `*.routes.ts` → `index.ts` (seul point d'entrée inter-modules).
- `src/web/{components,features,lib}/` : React + Tailwind (`dark:*` obligatoire, `390x844`, cibles ≥ 44 px), zéro import `src/server/`.
- **TypeScript ESM strict** : extensions `.js` sur imports relatifs, `import type` (`verbatimModuleSyntax`), gérer `T | undefined` (`noUncheckedIndexedAccess`).

## 3. Invariants & socle de toute appli
- **Multi-tenant** : identifiant du tenant (§7) sur chaque table et chaque requête ; non-membre → `404`, membre sans droits suffisants → `403`.
- **Comptes** : inscription libre **désactivée par défaut** (accès sur invitation) ; une appli peut l'activer, jamais par défaut.
- **Données & hébergement** : montants en centimes entiers (`*_cents`) ; Postgres ; conteneur sans état prêt pour Cloud Run (skill `cloud-run`).
- **Sécurité** : socle du skill `securite`. **IA** : derrière un port, validation humaine `PENDING_REVIEW` (skill `ia-hitl`). **PWA** : mobile-first, prête pour les stores (skill `mobile-first-pwa`).
- Ne jamais modifier `eslint.config.mjs`, `.dependency-cruiser.cjs` ni le modèle IA configuré sans demande explicite.
- **ESLint bloquant** : `≤ 300` L/fichier (extraire un sous-module dès `> 240` L), `≤ 80` L/fonction (hors `*.routes.ts` et tests), complexité `≤ 12`, `≤ 5` params, profondeur `≤ 4`, zéro `any`, `@ts-ignore`, `eslint-disable` ou `console.log`.

## 4. Tests & validation
- TDD strict sur `domain/` (`test/<mod>-domain/*.spec.ts`). Intégration via `fastify.inject()` sur une base de test jetable (`test/*.integration.spec.ts` : nominal + `404` + `403`).
- **Validation groupée unique en fin de tâche** : `pnpm check` (`docs:check` + typecheck + lint + dep-cruise + tests), plus `pnpm build` si `src/web/` est modifié (commande pnpm : §7).

## 5. Doc à jour (dans le même commit que le code)
| Tu changes… | Tu mets à jour… |
| :--- | :--- |
| un comportement visible (fonction, correctif, API, variable d'env) | `CHANGELOG.md` sous `## [Unreleased]` (+ `PRD.md` si l'usage change) |
| le schéma DB, une migration, un port, un module, la stack | `ARCHITECTURE.md` |
| une variable d'env | `.env.example` + `ARCHITECTURE.md` (+ `docs/GUIDE-DEPLOIEMENT.md` si la prod est concernée) |
| une règle UI, IA ou sécurité | le skill concerné |
| la procédure de prod | §8 + `.ops.local.md` (structure : `.ops.example.md`) |

- **CHANGELOG** (agent de développement, avant la validation finale) : `### Ajouté` / `### Modifié` / `### Corrigé`, une phrase orientée utilisateur par puce ; dispensés : refactor, tests, doc interne. Jamais de section de version hors release (§6).

## 6. Terminé & release
- **Terminé** = tests + `check` (+ `build`) verts, doc à jour (§5), commit Conventional Commits. **Auteur des commits, tags et PR = l'utilisateur seul** (sa config Git) : aucune IA en auteur ni en co-auteur (`Co-Authored-By`, « Generated with … »). Puis, **sauf mention contraire de l'utilisateur**, l'orchestrateur (ou l'agent si lot unique) enchaîne release + push + déploiement (§8) sans attendre de nouvelle demande.
- **Release** : vérifier que `[Unreleased]` couvre tous les `feat`/`fix` depuis le dernier tag (`git log vX.Y.Z..HEAD --oneline`) ; version SemVer dans les **fichiers de release** : `package.json`, `README.md` (`**Version :**`), `docker-compose.prod.yml` (`…_VERSION:-X.Y.Z`), `CHANGELOG.md` (`## [X.Y.Z] — AAAA-MM-JJ` sous `## [Unreleased]`) → `pnpm docs:check` → commit `chore(release): vX.Y.Z` → `git tag -a vX.Y.Z -m "Release vX.Y.Z"` → `git push origin main vX.Y.Z` → attendre la CI verte.
- **Images** : un push sur `main` publie `:main` et `:sha-*` ; seul un tag `vX.Y.Z` publie `:X.Y.Z` et `:latest`.
