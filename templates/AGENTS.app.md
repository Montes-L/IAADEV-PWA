## 7. Spécificités de l'appli
- **Shell** : commande pnpm (`pnpm`, ou chemin local) ; outils absents à contourner.
- **Tenant** : `<tenant>_id` et ses rôles.
- **Skills de l'appli** : `app-ui` (avec `mobile-first-pwa`) si `src/web/` ; `app-ia` (avec `ia-hitl`) si IA.
- **Tests d'intégration** : base de test utilisée.
- **Écarts au standard** : aucun | liste + lot de correction.

## 8. Prod
- **Avant toute opération prod, lire `.ops.local.md`** (non versionné). Les connexions aux consoles sont faites par l'utilisateur : ne jamais saisir de mot de passe.
- Hébergement, image et tag déployé.
- **Si nouvelle migration** : sauvegarder la base d'abord (commande dans `.ops.local.md`).
- **Déployer** : étapes.
- **Vérifier** : `GET /api/health` et la version servie.
- Ne jamais toucher aux variables d'env de prod (secrets) sans demande explicite.
