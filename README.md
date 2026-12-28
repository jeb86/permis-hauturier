# Permis-Hauturier.net — V03

Version de construction : pages publiques statiques Next.js, guide et premier cours gratuit, exercices interactifs originaux. Les comptes, paiements et contenus payants restent fermés.

## Développement

Node 24, pnpm 10. Installer avec `pnpm install --frozen-lockfile`, vérifier avec `pnpm typecheck` et `pnpm test`, construire avec `pnpm build`, puis `node scripts/verify-export.mjs`.

Le mode par défaut est non indexable. Pour valider le seul export public : `PHN_PUBLIC_SITE=1 pnpm build`, puis `PHN_PUBLIC_SITE=1 node scripts/verify-export.mjs`. Ne pas mettre cette variable en préproduction.

## Environnements et publication

| Usage | Configuration | Cible |
| --- | --- | --- |
| Tests locaux | `preview/wrangler.jsonc` | `phn-disposable`, D1 locale éphémère |
| Recette distante | `preview/remote.jsonc` | `phn-v03-preview`, D1 `phn-preprod-eu` |
| Site public | Chaîne distincte sur main | Aucun des fichiers ci-dessus |

La recette est accessible sur son adresse workers.dev avec contrôle d’accès. Aucun domaine personnalisé n’est déclaré. Les comptes de recette, les paiements Stripe fictifs et la progression sont séparés du site public. Voir la [notice de recette](preview/README.md).

**Attention avant tout envoi sur v03-preproduction** : le workflow candidate.yml tente de publier automatiquement la recette. Pour valider sans déployer, travailler sur une branche distincte. La vérification V03 contrôle les deux exports et les tests d’architecture indépendamment du workflow candidat. Elle ne bloque pas automatiquement le déploiement.

## Contrôles hors ligne

Avec Node 24, lancer `node --test tests/architecture.test.mjs` depuis la racine. Le test vérifie les configurations versionnées, le prototype historique et les règles métier sur SQLite en mémoire. Il ne consulte ni Cloudflare ni Stripe. Le prototype `worker/index.mjs` reste un support de test, sans configuration de publication.

Le schéma métier distingue les commandes, les événements Stripe et les droits. Le déclencheur SQL applique l’événement et met à jour le droit dans la même transaction. Une révocation est définitive pour cette commande dans le prototype. La politique de contestation reste à valider.
