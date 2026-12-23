---
name: cloud-run
description: "Conteneur sans état prêt pour Google Cloud Run (et toujours déployable en Docker simple) : migrations en job, rate-limit partagé, aucun travail après la réponse, stockage objet, Postgres managé, secrets, santé + version, logs JSON."
---

# Prêt pour Cloud Run

> Skill du standard IA (à modifier dans `standard-ia/skills/`). Le même conteneur tourne en Docker simple (auto-hébergé) **et** sur Cloud Run, qui peut lancer plusieurs instances, les arrêter à tout moment et brider le CPU hors requête.

- **Sans état** : rien d'utile sur le disque local (éphémère) ; tout état est dans Postgres ou le stockage objet.
- **Migrations** : jamais au démarrage d'une instance cloud ; commande dédiée (ex. `node dist/server/migrate.js`) lancée par un **Cloud Run Job** avant le déploiement. En auto-hébergé mono-instance, le démarrage peut migrer derrière une variable explicite (désactivée en cloud).
- **Rate-limit et quotas partagés** entre instances (Postgres ou Redis), jamais en mémoire seule.
- **Aucun travail après la réponse HTTP** (CPU bridé) : notifications, e-mails, IA → faits avant de répondre, ou écrits dans une file en base (outbox) traitée par un job ou Cloud Tasks.
- **Fichiers** : `StoragePort` → adaptateur compatible S3 (GCS, R2, MinIO) ; `local` réservé au dev et au mono-instance.
- **Base** : Postgres managé (Cloud SQL ou autre DBaaS) via `DATABASE_URL` ; pool de connexions borné par instance.
- **Secrets** : Secret Manager → variables d'env ; jamais dans l'image.
- **Cycle de vie** : écouter `PORT` ; sur `SIGTERM`, finir les requêtes en cours puis fermer le pool.
- **Santé** : `GET /api/health` → `{ status, version }` (version du `package.json`), rapide, sans dépendance lente.
- **Logs** : JSON sur stdout (niveau, message, id de requête), jamais de secret ni de donnée personnelle.
- **Déploiement** : image taguée `X.Y.Z` (jamais `main`) ; min-instances 0 ou 1 selon la latence voulue ; région UE (RGPD).
