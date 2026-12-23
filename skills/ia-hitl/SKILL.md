---
name: ia-hitl
description: "Agents IA derrière un port, avec validation humaine (HITL PENDING_REVIEW), sorties Zod, grounding web en 2 passes, quotas et traçabilité. Lire aussi le skill IA de l'appli s'il existe (AGENTS.md §7)."
---

# IA avec validation humaine

> Skill du standard IA (à modifier dans `standard-ia/skills/`). Agents, endpoints et règles propres à l'appli : skill IA de l'appli (`AGENTS.md` §7).

- **Port** : tout appel IA passe par `AIProviderPort` (`src/server/shared/ports/`) ; zéro import de SDK IA hors `adapters/`. Le modèle vient de la config (ne jamais le changer sans demande). Tests sans coût via un adaptateur `fake` déterministe (`AI_PROVIDER=fake`, obligatoire en CI).
- **HITL transactionnel** : une exécution crée seulement un run (`agent_runs`) en `PENDING_REVIEW`, aucune écriture métier. L'approbation crée les entités retenues dans une transaction (via les `index.ts` des modules concernés) puis passe le run à `ACCEPTED` / `PARTIALLY_ACCEPTED` ; sinon `REJECTED`. Transitions vérifiées dans `domain/`.
- **Sorties structurées** : JSON validé par Zod, 1 réparation max avant `FAILED` ; message d'erreur générique côté client (jamais le message brut du SDK).
- **Grounding web en 2 passes** : passe 1 recherche avec grounding, passe 2 structuration JSON à partir du texte annoté de citations `[n]` ; zéro URL inventée (`url = null` sans citation) ; sources persistées avec le run ; URLs de redirection du fournisseur résolues avant stockage ; seulement `http(s):`.
- **Garde-fous** : tracer `prompt_tokens`, `completion_tokens`, `model_name` ; quota par tenant **et** quota global quotidien, décompte et création du run atomiques ; rate-limit dédié sur les routes IA ; `maxOutputTokens` + timeout ; isolation stricte du tenant.
