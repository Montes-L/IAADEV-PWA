# ARCHITECTURE — Nom de l'appli

> Vérité technique. Pas de compteur ni de numéro de version de l'appli : `pnpm docs:check` vérifie que chaque table du code est citée ici (`` `nom_de_table` ``).

## 1. Principes
- Monolithe modulaire TypeScript, ports & adaptateurs, KISS (`AGENTS.md` §0–3).

## 2. Stack
| Couche | Choix | Raison |
| :--- | :--- | :--- |
| Serveur | Fastify + Zod | |
| Base | Postgres (Drizzle ORM) | |
| Web | React + Tailwind (PWA) | |

## 3. Arborescence & frontières
- Modules sous `src/server/modules/` et ce que chacun expose dans son `index.ts`.

## 4. Schéma de base de données
- `nom_de_table` : colonnes, clés, index.

## 5. Ports & adaptateurs
- `NomPort` : rôle ; adaptateurs (dont `fake`).

## 6. Qualité, sécurité & CI
- `pnpm check`, seuils ESLint, frontières, scans (skill `securite`).

## 7. Déploiement & configuration
- Conteneur (skill `cloud-run`), variables d'env (toutes dans `.env.example`), migrations, sauvegarde.
