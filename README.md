# Permis-Hauturier.net — V03

Version de construction : pages publiques statiques Next.js, guide et premier cours gratuit, exercices interactifs originaux. Les comptes, paiements et contenus payants restent fermés.

## Développement

Node 24, pnpm 10. Installer avec `pnpm install --frozen-lockfile`, vérifier avec `pnpm typecheck` et `pnpm test`, construire avec `pnpm build`, puis `node scripts/verify-export.mjs`.

Le mode par défaut est non indexable. Pour valider le seul export public : `PHN_PUBLIC_SITE=1 pnpm build`, puis `PHN_PUBLIC_SITE=1 node scripts/verify-export.mjs`. Ne pas mettre cette variable en préproduction.

## Déploiement

La configuration Wrangler de préproduction est distincte, sans route, sans URL publique et sans binding de production. Aucun déploiement automatique par cette configuration. Ne pas appliquer au Worker public. Reconnecter GitHub, vérifier les tests et définir une route de test protégée avant toute mise en ligne.

## Architecture validée

Cloudflare Workers + D1 (juridiction UE) + Better Auth (à auditer avant ouverture) + Stripe Checkout + R2 privé. Les animations publiques peuvent utiliser YouTube. Aucun secret, compte client ni transaction n'est intégré à cette version. L'intégration des fonctions serveur sera développée et testée séparément de l'export public. Le site ne reproduit pas de carte SHOM.

## Serveur de préproduction

Le Worker réserve /api/* et délègue les pages au binding ASSETS. GET /api/health vérifie uniquement le processus. Les routes candidat et Stripe répondent 503 sans traiter les données. Aucun accès de laboratoire ni secret n'est inclus. La préproduction devra être protégée avant attribution d'une route.

Le schéma métier migrations/0001_course.sql cible une base vide, distincte du laboratoire. Les dates sont en secondes Unix et les montants en centimes EUR. Le schéma Better Auth et sa migration restent à produire séparément. Ne jamais copier les tables de test. Vérifier la session avant chaque opération. Pour Stripe, distinguer événement déjà reçu et commande non concordante lorsqu'aucune ligne n'est insérée. Le déclencheur SQL rend atomiques l'enregistrement de l'événement et la mise à jour du droit. Une révocation est définitive pour cette commande dans ce prototype. La politique de contestation reste à valider.

Exécuter node --test tests/architecture.test.mjs avec Node 24. Ces tests SQLite locaux ne couvrent ni un déploiement D1 distant, ni Stripe Checkout réel.
