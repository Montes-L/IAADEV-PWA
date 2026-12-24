# Pense-bête — Développer avec l'IA (Claude Code & Antigravity)

> Fichier du **standard IA** (copié par `sync.mjs` : le modifier dans le repo du standard, pas dans l'appli).
> **Principe :** 100 % sans état — tu peux supprimer toutes tes conversations à tout moment. La mémoire du projet vit dans Git (`AGENTS.md`, `.agent/skills/`, `ARCHITECTURE.md`, `PRD.md`, `CHANGELOG.md`) ; les accès prod dans `.ops.local.md` (non versionné).

---

## 1. Choix du modèle

| Phase | Objectif | Claude Code | Antigravity |
| :--- | :--- | :--- | :--- |
| **Conception** *(lecture seule)* | Te challenger, cadrer, découper en lots, choisir les modèles | `/model opus` | **Gemini Neon** (ou Carbon), ou le modèle **Orchestrator** |
| **Exécution — simple** *(fix, doc, config, petite UI)* | Appliquer un prompt en 1 passe | `haiku` | **Gemini Hydrogen (Low)** |
| **Exécution — standard** *(feature fullstack, SQL, tests, sécurité, IA)* | Appliquer un prompt + tests | `sonnet` | **Gemini Hydrogen (Medium)** |

> Le prompt de conception annonce toujours le modèle de chaque lot (le plus petit possible, raison en 1 ligne sinon). Tu n'as pas à choisir : applique celui annoncé.

---

## 2. Claude Code

### Conception
1. Lance `claude` à la racine du repo (ou **`/clear`**), puis `/model opus`.
2. *(Optionnel)* Plan Mode (`Shift+Tab`) pour verrouiller la lecture seule.
3. `/prompt-conception <ton besoin en 2-3 phrases>` : l'IA lit le code, **te challenge avec des questions à options** (outil AskUserQuestion), sort les prompts, puis te propose la suite :
   - **« Lance l'orchestration »** : la session devient orchestrateur. Elle lance 1 sous-agent séquentiel par lot avec le modèle annoncé, relit chaque diff, relance `check`, commite, puis release + prod (§4). Idéalement en auto mode.
   - **« Donne-moi les prompts »** : passe à l'exécution ci-dessous.

### Exécution (un prompt)
1. **`/clear`** (indispensable : ne pas repayer la conception à chaque tour), puis `/model haiku` ou `sonnet` (celui annoncé).
2. Colle le prompt : l'agent va jusqu'à `check`, commit, puis release + prod (§4).

---

## 3. Antigravity

### Conception (nouvelle conversation)
- Modèle **Gemini Neon** (ou **Orchestrator**). Envoie :
  ```text
  Mode Conception : <ton besoin en 2-3 phrases>.
  Suis .agent/skills/prompt-conception/SKILL.md (challenge avec /grill-me), sans rien modifier.
  ```
- Le challenge passe par **`/grill-me`**, intégré à Antigravity (rien à installer).

### Exécution
- **Un lot** : nouvelle conversation, modèle annoncé (**Hydrogen Low / Medium**), colle le prompt.
- **Plusieurs lots**, au choix :
  1. **Modèle Orchestrator** : un modèle qui planifie (Neon / Carbon) associé à un exécutant rapide (Hydrogen). C'est le « gros modèle → petit modèle » natif d'Antigravity.
  2. **`/swarm`** *(aperçu, gourmand en quota)* : c'est toi qui le tapes (l'agent ne peut pas le lancer seul), suivi des lots **avec le modèle de chacun** (sinon tous les workers prennent le modèle de la conversation) ; lots séquentiels s'ils touchent les mêmes fichiers.
  3. **1 conversation par lot**, dans l'ordre du tableau récapitulatif, avec le modèle indiqué.
- Le dernier lot (ou une conversation dédiée) fait release + prod (§4).

---

## 4. Fin de tâche, release & prod (définition de terminé)

**Par défaut, chaque tâche va jusqu'en prod sans que tu aies à le redemander** (sauf si tu dis « sans release » / « pas de prod »). Procédure qui fait foi : `AGENTS.md` §6 (release) et §8 (prod de l'appli).

1. Tests + `pnpm check` (+ `pnpm build` si `src/web/`) verts ; doc à jour (`AGENTS.md` §5) dont `CHANGELOG.md` `[Unreleased]`.
2. Commit Conventional Commits (`feat(tasks): …`, `fix(budget): …`) sur `main`.
3. Release : version SemVer dans les fichiers de release + section `## [X.Y.Z] — AAAA-MM-JJ` du CHANGELOG → `chore(release): vX.Y.Z` → tag `vX.Y.Z` → push → CI verte.
4. Prod : procédure de l'appli (`AGENTS.md` §8 + `.ops.local.md`), avec sauvegarde de la base si nouvelle migration.

---

## 5. Relais Claude Code ↔ Antigravity

- Mêmes règles (`CLAUDE.md` → `AGENTS.md`) et mêmes skills (`.claude/skills` → `../.agent/skills`).
- Avant de changer d'outil : tout est commité (ou ce qui reste est écrit dans le message de commit) ; l'autre outil repart de Git.
- Prod : `.ops.local.md`. Antigravity le lit si l'accès aux fichiers ignorés par Git est autorisé (`allowAgentAccessGitignoreFiles: true` dans `userSettings` de `~/.gemini/config/config.json`, une fois par machine, Antigravity fermé).

---

## 6. Règles anti-gaspillage

- **Jamais 2 tâches dans la même conversation** : `/clear` (Claude Code) ou nouvelle conversation (Antigravity).
- **Ne jamais écrire « Lis d'abord AGENTS.md »** : il est injecté automatiquement.
- **1 lot = ~6–8 fichiers** ; au-delà, faire découper (backend / frontend).
- **Fichier > 240 L** : le prompt prévoit une extraction (ESLint bloque à 300 L).
- **Validation unique en fin de tâche** : `pnpm check` (+ `build` si `src/web/`).

---

## 7. Carte du dépôt

| Fichier | Qui le lit, quand | Rôle |
| :--- | :--- | :--- |
| `AGENTS.md` (+ `CLAUDE.md`, symlink) | les deux outils, automatiquement | Règles : bloc commun du standard (§0–6) + section de l'appli (§7–8) |
| `.agent/skills/<nom>/` (+ `.claude/skills`, symlink) | à la demande, ou `/<nom>` | `prompt-conception`, `mobile-first-pwa`, `ia-hitl`, `securite`, `cloud-run` + skills de l'appli (`app-*`) |
| `ARCHITECTURE.md`, `PRD.md` | toi + gros modèle en conception | Vérité technique (tables, ports, stack) et fonctionnelle |
| `CHANGELOG.md` | toi, à chaque release | Historique orienté utilisateur |
| `README.md`, `docs/GUIDE-DEPLOIEMENT.md` | toi | Installation, déploiement, sauvegarde, rollback |
| `.ops.local.md` *(non versionné)* | l'IA, avant toute opération prod | Accès prod : URLs, identifiants techniques, commandes |
| `scripts/check-docs.mjs` | `pnpm check` et la CI | Cohérence de la doc : versions, tables, variables d'env |
| `docs/WORKFLOW-IA.md` *(ce fichier)* | toi, avant une session | Comment piloter l'IA |

> **À retenir :** dans 3 mois, relis seulement ce fichier (piloter l'IA), puis `README.md` / `ARCHITECTURE.md` si besoin. Le reste est lu par l'IA au bon moment.

---

## 8. Mettre à jour le standard

- Le standard vit dans son propre repo, cloné dans `<standard>` (`git pull` pour le mettre à jour) ; son `CHANGELOG.md` dit ce qui a changé.
- Dans une appli : `node <standard>/sync.mjs` à la racine, relire le diff, `pnpm check`, commit `chore(standard): standard IA vX.Y.Z`.
- Un manque du standard découvert en route : le noter dans `<standard>/CHANGELOG.md` (`[Unreleased]`), pas seulement dans l'appli.
