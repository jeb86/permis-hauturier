# Recette candidat

Environnement isolé de la branche v03-preproduction. Les pages de compte sont activées uniquement avec PHN_CANDIDATE_PREVIEW=1 et PHN_PUBLIC_SITE absent. Le fichier wrangler.jsonc du sous-dossier preview sert exclusivement aux tests locaux. La configuration distante est remote.jsonc, avec index.mjs comme seul point d’entrée. Ne déployer ni local.mjs ni les fichiers de test.

## Validation locale sans publication

Depuis la racine, utiliser Node 24, pnpm 10, pnpm install --frozen-lockfile puis PHN_CANDIDATE_PREVIEW=1 pnpm build. Dans preview, installer les dépendances npm et vérifier le paquet avec npx wrangler deploy --config remote.jsonc --dry-run. Les tests npm test utilisent Chrome, une base éphémère, un faux prestataire Checkout et une boîte fictive.

## Recette distante

Seul `preview/remote.jsonc` cible le Worker existant `phn-v03-preview`. Après la vérification V03, le workflow réutilisable `candidate.yml` compile et teste la recette sans secret Cloudflare. Il conserve l’export et le verrou npm pendant sept jours. Seul le job de publication sur `v03-preproduction` utilise l’environnement protégé. Il réutilise cet export, réinstalle les dépendances verrouillées et vérifie que la révision est toujours en tête de branche avant la publication. Le groupe `phn-v03-preview` autorise une seule publication à la fois, sans interrompre celle en cours. Une exécution en attente peut être remplacée. L’environnement GitHub est `phn-preproduction`. Ne pas remettre le jeton général en cas de refus d’autorisation.

Toutes les requêtes passent par le Worker avant les fichiers statiques. Le POST Stripe sur /api/stripe/webhook utilise sa propre vérification de signature. Les URL de versions intermédiaires sont désactivées. Le contrôle automatisé de configuration ne vérifie pas les paramètres actifs de Cloudflare.

**D1** — Les migrations 0001 à 0003 ont déjà été appliquées manuellement sur phn-preprod-eu sans historique Wrangler. Ne pas les rejouer. Vérifier le schéma et l’historique avant toute migration ultérieure. Ne pas importer la base de laboratoire.

## Paramètres et recette après autorisation

Configurer les secrets uniquement sur le Worker phn-v03-preview. GATE est le mot de passe HTTP du compte preview (au moins 24 caractères aléatoires), BETTER_AUTH_SECRET une autre valeur aléatoire d’au moins 32 octets. TEST_EMAILS contient uniquement les adresses de recette autorisées, séparées par une virgule. MAIL_FROM et MAIL_KEY concernent le fournisseur de test Resend proposé, à valider avant tout envoi.

STRIPE_SECRET_KEY doit appartenir au bac à sable Stripe. Configurer dans le même bac les événements checkout.session.completed et checkout.session.async_payment_succeeded à l’adresse ORIGIN suivie de /api/stripe/webhook. Placer son secret de signature dans STRIPE_WEBHOOK_SECRET. Ne jamais transmettre de valeur sensible par dépôt, journal ou conversation.

Ouvrir /connexion/, créer le compte autorisé, vérifier le courriel, se connecter, annuler un premier paiement puis essayer une carte de test Stripe. Comparer les identifiants de session et d’événement dans la base et Stripe. Vérifier le refus avant paiement, puis la leçon et sa progression après reconnexion. Rejouer la notification et contrôler l’absence de doublon. En cas d’écart, fermer l’accès en retirant GATE et examiner les journaux sans données sensibles.

Le contenu de démonstration est servi par le Worker. Les vidéos R2 et les remboursements ne font pas partie de cette recette.
