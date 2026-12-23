---
name: mobile-first-pwa
description: "UI PWA mobile-first (390x844, dark:*, cibles >= 44 px) et check-list « prête pour les stores », pour src/web/. Lire aussi le skill UI de l'appli s'il existe (AGENTS.md §7)."
---

# PWA mobile-first

> Skill du standard IA (à modifier dans `standard-ia/skills/`). Règles propres à l'appli (navigation, libellés métier…) : skill UI de l'appli (`AGENTS.md` §7).

- **Viewports & cibles** : `390x844` primaire, `1280x800` secondaire (`md:`/`lg:`). Zéro scroll horizontal sur mobile. Cibles tactiles `min-h-11 min-w-11` (≥ 44 px) sur tout contrôle interactif.
- **Dark mode obligatoire** : variantes `dark:*` sur tout fond, texte et bordure ; pas de flash au chargement.
- **Arborescence & taille** : `src/web/{components,features,lib}/` (côté serveur, uniquement `src/shared/contracts/`). Découper dès `80` L par composant et `240` L par fichier, avec des hooks TanStack Query dédiés.
- **États** : vides explicites, skeletons sobres, erreurs lisibles ; animations sous `prefers-reduced-motion`.
- **Réglages = menu de sections** : lignes `min-h-14` + chevron, sous-page avec retour, jamais une longue pile de cartes.
- **Notifications push** : activées par un clic explicite ; interrupteurs `role="switch"` accessibles ; deep-link par ancre `#<type>-<id>` + `id` et `scroll-mt-20` sur l'élément cible.
- **Accessibilité** : label sur chaque champ, contraste AA, navigation clavier sur desktop.

## Prête pour les stores (sans publier)
- Manifest : `id`, `name`, `short_name`, `description`, `start_url`, `scope`, `display: standalone`, `theme_color`, `background_color`, `lang`, `categories`.
- Icônes 192 et 512 en `purpose: any` **et** icônes `maskable` séparées (contenu dans le cercle central de 80 %) ; icône Apple 180 px.
- `screenshots` : au moins 1 `form_factor: narrow` (390x844) et 1 `wide`, pour l'installation enrichie.
- Page hors ligne servie par le service worker ; nouvelle version proposée sans bloquer l'utilisateur (« Mettre à jour » → recharger).
- HTTPS ; `/.well-known/assetlinks.json` servi (Android : empreinte de la clé de signature, à remplir le jour de la publication).
- Lighthouse sans erreur PWA ; installable sur Android (Chrome) et iOS (écran d'accueil).
- Publication (seulement sur demande) : Android = Trusted Web Activity via PWABuilder ou Bubblewrap (compte Google Play) ; iOS = projet Xcode PWABuilder (compte Apple Developer ; Apple refuse une simple copie du site : prévoir une vraie valeur, ex. notifications).
