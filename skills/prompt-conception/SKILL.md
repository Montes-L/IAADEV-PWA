---
name: prompt-conception
description: "Mode Conception (gros modèle) : challenge l'utilisateur par des questions à options, cadre un fix ou une évolution, puis génère des prompts d'exécution courts et autoportants, avec le plus petit modèle possible par lot."
---

# Mode Conception — challenge, puis prompts d'exécution

> Skill du standard IA (à modifier dans `standard-ia/skills/`, puis `sync.mjs`). Commande pnpm et skills propres à l'appli : `AGENTS.md` §7.

## Procédure stricte
1. **Faits d'abord** : lire uniquement les fichiers directement impactés (+ `ARCHITECTURE.md` si schéma DB, ports ou modules touchés ; + `PRD.md` si l'usage change) et lancer `wc -l` sur chacun. Ce qui se vérifie dans le code ne se demande pas.
2. **Challenge** (avant tout prompt) : ne poser que les **décisions** qui reviennent à l'utilisateur, chacune avec des options de réponse.
   - **Claude Code** : outil `AskUserQuestion` — 4 questions max par round, 2 à 4 options, l'option recommandée en premier (« (Recommandé) »), au moins une question KISS (« version minimale ? », « faut-il vraiment … ? »).
   - **Antigravity** : son **`/grill-me`** intégré (rien à installer), en proposant des options.
   - Arrêter quand plus aucune décision n'est ouverte ; résumer les décisions en 3–6 puces.
3. **KISS** : retenir la variante la plus simple ; justifier en 1 ligne toute complexité gardée.
4. **Taille** : tout fichier cible > `240` L → prévoir l'extraction d'un sous-module dans le prompt.
5. **Doc** : appliquer la carte `AGENTS.md` §5 et écrire dans le prompt la mise à jour exacte (CHANGELOG, ARCHITECTURE, PRD, `.env.example`, skill, § Prod) ; rien sur un bugfix purement interne.
6. **Modèle de chaque lot** (toujours annoncé) : le **plus petit** par défaut — Claude Code `haiku` / Antigravity **Gemini Hydrogen (Low)**. `sonnet` / **Hydrogen (Medium)** seulement si logique serveur subtile, migration de données, IA, sécurité ou > 6 fichiers ; `opus` / **Neon (High)** exceptionnel (refacto transverse). Raison en 1 ligne dès que ce n'est pas le plus petit.
7. **Découper** : 1 lot = ~6–8 fichiers max. Plusieurs lots → tableau en tête : `Lot | Ordre | Modèle Claude Code | Modèle Antigravity | Raison` (ordre = dépendances de fichiers partagés).
8. **Ne modifier aucun fichier du dépôt.**
9. Sortir le(s) prompt(s) au format ci-dessous, puis **demander la suite** (question à options) : « Je lance l'orchestration » (1 agent par lot au modèle annoncé, `AGENTS.md` §1 ; dans Antigravity : modèle Orchestrator, ou `/swarm` que l'utilisateur tape avec le tableau des lots) ou « Je te donne les prompts » (1 nouvelle conversation par lot).

## Format du prompt d'exécution

```markdown
## Modèle d'exécution
- Claude Code : `<haiku | sonnet | opus>` — Antigravity : `<Gemini Hydrogen Low | Hydrogen Medium | Neon High>`
- Raison : <AUCUNE (plus petit modèle) | 1 ligne>

## Objectif
<1-2 phrases claires sur le fix ou l'évolution>

## Décisions prises (ne pas reposer)
- <décision issue du challenge>

## Mode Économie Stricte
- 1 seul agent (aucun sous-agent), zéro exploration large.
- Skill(s) à lire : <AUCUN | chemins exacts sous .agent/skills/>.
- Commande pnpm : `<celle d'AGENTS.md §7>`.

## Fichiers exacts à lire (jauge : 300 L/fichier, extraire si > 240 L)
- `<chemin>` (<N> L) — <rôle / zone à modifier>

## Plan d'implémentation ciblé
1. <Étape précise et atomique>
2. **Doc (AGENTS.md §5) :** <AUCUNE | mise à jour exacte de CHANGELOG.md / ARCHITECTURE.md / PRD.md / .env.example / skill / § Prod>

## Tests attendus
- <test unitaire domain/ ou intégration fastify.inject() nominal + 404 + 403>

## Validation finale
`<commande pnpm> check` (+ `<commande pnpm> build` si `src/web/` modifié)

## Clôture (AGENTS.md §6)
- Tests + `check` (+ `build`) verts, doc à jour → commit Conventional Commits.
- **Sauf mention contraire de l'utilisateur** : l'orchestrateur (ou l'agent si lot unique) enchaîne release + push + déploiement (AGENTS.md §6 et §8) et vérifie `GET /api/health` + la version servie.
```
