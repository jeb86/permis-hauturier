# permis-hauturier.net — V1

Première base du futur site pédagogique permis-hauturier.net.

## Stack
- Next.js / React / TypeScript
- Déploiement cible : Cloudflare Workers
- Dépôt : GitHub
- Authentification / progression : Supabase (étape ultérieure)
- Paiement : Stripe (étape ultérieure)

## Lancer localement
```bash
npm install
npm run dev
```
Puis ouvrir http://localhost:3000.

## Préparer Cloudflare Workers
Cloudflare recommande en 2026 `vinext` pour les nouveaux projets Next.js sur Workers.

Depuis le dossier du projet :
```bash
npx vinext check
npx vinext init
```
Choisir **Cloudflare Workers** comme cible lorsque demandé.

Tester ensuite :
```bash
npm run dev:vinext
npm run build:vinext
```

Puis déployer :
```bash
npx @vinext/cloudflare deploy
```

Une autre méthode officielle consiste à créer directement le projet avec :
```bash
npm create cloudflare@latest -- permis-hauturier --framework=next
```

## Pages déjà présentes
- `/` Accueil
- `/cours`
- `/exercices`
- `/examens-blancs`
- `/espace-candidat`
- `/tarifs`
- `/connexion`

## Suite logique
1. Mettre le projet sur GitHub.
2. Initialiser vinext / Cloudflare Workers.
3. Vérifier la V1 sur l'URL `workers.dev`.
4. Connecter `permis-hauturier.net` seulement après validation.
5. Rédiger le premier module pédagogique.
6. Ajouter Supabase, puis Stripe lorsque le modèle commercial est figé.
