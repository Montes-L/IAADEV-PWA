# Changelog — Standard IA

Toutes les évolutions notables du standard sont documentées dans ce fichier (SemVer).
Un manque découvert en développant une appli se note ici, sous `[Unreleased]`.

## [Unreleased]

## [0.1.3] — 2026-12-24

### Modifié
- Standard rendu agnostique : plus aucune appli ni chemin local cité ; installation par `git clone` dans un dossier au choix (`<standard>`).
- README : section « Périmètre » (ce qui vaut pour tout projet, ce qui suppose la stack web TypeScript + PWA + Cloud Run + Postgres).

## [0.1.2] — 2026-12-24

### Modifié
- Release : l'utilisateur est le seul auteur des commits, tags et PR ; aucune IA en auteur ni en co-auteur (`Co-Authored-By`, « Generated with … »).

## [0.1.1] — 2026-12-23

### Corrigé
- Antigravity : `/swarm` ne peut être lancé que par l'utilisateur, et ses workers prennent le modèle de la conversation sauf si l'utilisateur nomme celui de chaque lot (bloc commun, `prompt-conception`, `WORKFLOW-IA`).

## [0.1.0] — 2026-12-23

### Ajouté
- Bloc commun d'`AGENTS.md` : principes (KISS, appli générique, source unique, tout dans Git), modes Exécution / Conception / Orchestration pour Claude Code et Antigravity (*Orchestrator*, `swarm`), socle attendu (inscription libre désactivée par défaut, Postgres, Cloud Run, sécurité, IA avec validation humaine, PWA prête pour les stores), carte « tu changes X → tu mets à jour Y », définition de terminé et release.
- Skills `prompt-conception` (challenge : AskUserQuestion dans Claude Code, `/grill-me` intégré dans Antigravity), `mobile-first-pwa` (avec la check-list stores), `ia-hitl`, `securite`, `cloud-run`.
- `scripts/check-docs.mjs` : versions alignées dans les fichiers de release, tables documentées, variables d'env dans `.env.example`, aucune version de l'appli écrite en dur dans la doc.
- `sync.mjs` : installe et met à jour le standard dans une appli, rejouable sans effet.
- Modèles : `README`, `PRD`, `ARCHITECTURE`, `CHANGELOG`, `.ops.example.md`, section appli d'`AGENTS.md`.
- Pense-bête `WORKFLOW-IA.md` : modèles, Claude Code, Antigravity, relais entre outils, mise à jour du standard.
