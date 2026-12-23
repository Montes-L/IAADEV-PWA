---
name: securite
description: "Socle de sécurité de toute appli : en-têtes et CSP, contrôle d'origine, comptes et sessions, uploads, quotas IA, secrets, scans CI. À lire pour toute tâche auth, upload, IA, en-têtes HTTP, image Docker ou CI."
---

# Socle de sécurité

> Skill du standard IA (à modifier dans `standard-ia/skills/`). Chaque point est attendu dans toute appli ; un écart se note dans `AGENTS.md` §7 avec son lot de correction.

## HTTP & navigateur
- En-têtes globaux : `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, HSTS (si HTTPS) et **`Content-Security-Policy`** stricte (`default-src 'self'`, aucun script inline, `frame-ancestors 'none'`).
- Cookies de session `HttpOnly` + `SameSite=Lax` (+ `Secure` en HTTPS) **et** contrôle `Origin`/`Referer` = `APP_BASE_URL` sur toute requête qui modifie (y compris `multipart` et formulaires).
- Rate-limit global + dédié (auth, IA, imports), **partagé entre instances** (skill `cloud-run`) ; `TRUST_PROXY` seulement derrière un reverse-proxy.
- Toute entrée validée par Zod ; toute URL externe affichée ou stockée : `http(s):` uniquement.

## Comptes & sessions
- Inscription libre désactivée par défaut (invitations à usage unique et expirantes) ; une appli peut l'activer, jamais par défaut.
- Mots de passe `scrypt` (ou SSO OIDC avec PKCE) ; au login, même travail si l'e-mail est inconnu (hash factice, anti-énumération).
- Sessions : jeton haché en base, révocable, **purgé à expiration**.
- Rôles : non-membre → `404`, membre sans droits → `403` ; donnée masquée pour un rôle = aussi ses fichiers liés.

## Fichiers
- Taille max (`MAX_UPLOAD_MB`) appliquée partout ; type réel vérifié par **magic bytes** (jamais l'extension ni le `Content-Type` seuls), liste blanche.
- Téléchargement : `Content-Disposition: attachment` et `Content-Security-Policy: default-src 'none'; sandbox` ; jamais d'URL publique devinable.
- Fichier orphelin supprimé si l'écriture en base échoue ; imports tabulaires plafonnés (taille, lignes, colonnes).

## IA & coûts
- Quota par tenant + quota global quotidien, décompte atomique ; `maxOutputTokens` + timeout ; erreurs génériques (skill `ia-hitl`).

## Secrets, image & CI
- Secrets uniquement en variables d'env (Secret Manager en cloud) : jamais dans Git, l'image, les logs ni les réponses ; `.env.example` sans valeur réelle.
- Image : utilisateur non-root, base épinglée, `.dockerignore` strict, healthcheck.
- CI : Dependabot (npm, GitHub Actions, Docker), `pnpm audit --audit-level high`, scan de l'image (ex. Trivy) avant publication.
