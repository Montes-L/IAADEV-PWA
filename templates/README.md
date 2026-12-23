# Nom de l'appli

Une phrase : ce que fait l'appli, pour qui.

**Version :** `0.1.0` — PWA mobile-first, monolithe modulaire TypeScript, un conteneur Docker.

## Démarrer en local

```bash
cp .env.example .env
pnpm install
pnpm dev:server   # API
pnpm dev:web      # interface
```

## Commandes

| Commande | Rôle |
| :--- | :--- |
| `pnpm check` | Validation complète : doc (`docs:check`), types, lint, frontières, tests |
| `pnpm build` | Build frontend + backend |

## Documentation

- [PRD.md](./PRD.md) — besoins fonctionnels
- [ARCHITECTURE.md](./ARCHITECTURE.md) — technique : stack, modules, schéma, ports
- [CHANGELOG.md](./CHANGELOG.md) — historique des versions
- [docs/WORKFLOW-IA.md](./docs/WORKFLOW-IA.md) — piloter l'IA (Claude Code & Antigravity)
