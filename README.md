# Permis-Hauturier.net — V03

Version de construction : pages publiques statiques Next.js, guide et premier cours gratuit, exercices interactifs originaux. Les comptes, paiements et contenus payants restent fermés.

## Développement

Node 24, pnpm 10. Installer avec `pnpm install --frozen-lockfile`, vérifier avec `pnpm typecheck` et `pnpm test`, construire avec `pnpm build`, puis `node scripts/verify-export.mjs`.

Le mode par défaut est non indexable. Pour valider le seul export public : `PHN_PUBLIC_SITE=1 pnpm build`, puis `PHN_PUBLIC_SITE=1 node scripts/verify-export.mjs`. Ne pas mettre cette variable en préproduction.

## Déploiement

La configuration Wrangler de préproduction est distincte, sans route, sans URL publique et sans binding de production. Aucun déploiement automatique par cette configuration. Ne pas appliquer au Worker public. Reconnecter GitHub, vérifier les tests et définir une route de test protégée avant toute mise en ligne.

## Architecture validée

Cloudflare Workers + D1 (juridiction UE) + Better Auth (à auditer avant ouverture) + Stripe Checkout + R2 privé. Les animations publiques peuvent utiliser YouTube. Aucun secret, compte client ni transaction n'est intégré à cette version. L'intégration des fonctions serveur sera développée et testée séparément de l'export public. Le site ne reproduit pas de carte SHOM.
