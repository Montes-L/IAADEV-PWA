# Standard IA

Règles, skills et outils communs pour développer des applis avec l'IA (Claude Code & Antigravity) : **KISS**, challenge avant de coder, petits modèles pour exécuter, tests + `check`, CHANGELOG, commit à chaque fin de dev, release SemVer, socle de sécurité, PWA prête pour les stores, conteneur prêt pour Cloud Run + Postgres.

Version : voir [CHANGELOG.md](./CHANGELOG.md). Socle attendu de toute appli : [AGENTS.base.md](./AGENTS.base.md) §3.

## Périmètre

| Partie | S'applique à |
| :--- | :--- |
| `AGENTS.base.md` §0, §1, §5, §6 · skill `prompt-conception` · `WORKFLOW-IA.md` | **Tout projet** piloté avec Claude Code ou Antigravity : principes (KISS, source unique, tout dans Git), modes Conception / Exécution / Orchestration, doc à jour, CHANGELOG, release SemVer |
| `AGENTS.base.md` §2–4 · skills `mobile-first-pwa`, `securite`, `cloud-run`, `ia-hitl` · `check-docs.mjs` · `sync.mjs` | **Une stack précise** : appli web multi-utilisateur en TypeScript (Node + React/Tailwind, Drizzle, Zod), PWA, conteneur Cloud Run, Postgres, pnpm |

Pour un autre type de projet (CLI, librairie, Python, app native, jeu…), seule la première ligne convient telle quelle.

## Installation

Cloner ce repo une fois, où tu veux ; dans la suite, `<standard>` désigne ce dossier.

```bash
git clone https://github.com/Montes-L/IAADEV-PWA.git <standard>
```

Prérequis : Node.js ≥ 20 et pnpm dans l'appli.

## Contenu

| Élément | Où il va dans l'appli | Rôle |
| :--- | :--- | :--- |
| `AGENTS.base.md` | bloc §0–6 d'`AGENTS.md`, entre marqueurs `standard-ia` | Règles communes, lues automatiquement par les deux outils |
| `skills/` | `.agent/skills/` (écrasés) | `prompt-conception`, `mobile-first-pwa`, `ia-hitl`, `securite`, `cloud-run` |
| `WORKFLOW-IA.md` | `docs/WORKFLOW-IA.md` (écrasé) | Pense-bête pour piloter l'IA |
| `scripts/check-docs.mjs` | `scripts/check-docs.mjs` (écrasé) | Cohérence de la doc, lancé en premier par `pnpm check` |
| `templates/` | racine, **seulement s'ils manquent** | `README`, `PRD`, `ARCHITECTURE`, `CHANGELOG`, `.ops.example.md`, section appli d'`AGENTS.md` |

Reste propre à chaque appli : `AGENTS.md` §7–8, les skills `app-*` (et tout autre skill hors du standard), la doc produit, `.ops.local.md`.

## Mettre une appli au standard (ou à jour)

```bash
cd <appli>
node <standard>/sync.mjs
git diff            # relire
pnpm check          # puis commit « chore(standard): standard IA vX.Y.Z »
```

`sync.mjs` est rejouable (un 2e lancement affiche « rien à changer »). Il crée aussi les liens `CLAUDE.md → AGENTS.md` et `.claude/skills → ../.agent/skills`, ajoute `.ops.local.md` au `.gitignore`, ajoute `docs:check` au `package.json` et le place en tête de `check`. Il ne modifie ni le code ni la CI : il rappelle d'ajouter l'étape `pnpm docs:check` si elle manque.

## Nouvelle appli

1. `git init`, puis `node <standard>/sync.mjs` (un template de code est prévu).
2. Remplir `AGENTS.md` §7–8, `PRD.md`, et `.ops.local.md` (copie de `.ops.example.md`).
3. Première conception : `/prompt-conception` (Claude Code, opus) ou Antigravity (Neon / Orchestrator).

## Faire évoluer le standard

1. `git pull` dans `<standard>` pour récupérer la dernière version ; pour le faire évoluer, modifier ici et noter le changement sous `## [Unreleased]` du `CHANGELOG.md`.
2. Release : section `## [X.Y.Z] — AAAA-MM-JJ`, commit `chore(release): vX.Y.Z`, tag `vX.Y.Z`.
3. Relancer `sync.mjs` dans chaque appli. Skill renommé ou supprimé : supprimer l'ancien dossier à la main dans chaque appli (le CHANGELOG le signale).
