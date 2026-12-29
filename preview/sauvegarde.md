# Exercice de récupération D1 en préproduction

Depuis preview avec Node 24, lancer `node sauvegarde.mjs test` (sqlite3 requis). Les migrations alimentent uniquement une base locale jetable. Le test compare les compteurs des onze tables et de la vue, vérifie les droits et les remboursements et rejette une mauvaise clé ou une archive modifiée.

## Export manuel après choix des emplacements

Utiliser un poste de confiance avec disque chiffré, Wrangler du projet installé et authentifié sur le compte de préproduction. Garder la clé dans un volume protégé distinct des archives, hors dépôt. Une clé perdue rend les archives illisibles. Ne jamais transmettre de clé, de jeton ou de fichier SQL dans le chat.

1. Une seule fois, exécuter `node sauvegarde.mjs key /volume-cle/phn.key`. Sauvegarder la clé séparément.
2. Choisir un nom neuf à chaque fois et lancer `node sauvegarde.mjs backup /volume-cle/phn.key /volume-archives/phn-AAAA-MM-JJ-HHMM.enc`. L'unique opération distante est un export de phn-preprod-eu. Programmer hors activité car l'export peut interrompre les requêtes. Le SQL en clair transite par un dossier temporaire privé supprimé en fin normale. En cas d'arrêt brutal, vérifier les dossiers temporaires phn-dr-.
3. Depuis la copie indépendante, exécuter `node sauvegarde.mjs check /volume-cle/phn.key /volume-archives/phn-AAAA-MM-JJ-HHMM.enc`. La restauration SQLite en mémoire vérifie l'intégrité, les clés étrangères et les objets métier. Comparer les compteurs avec ceux relevés à la source au même instant. Consigner date, durée, écarts et résultat sans identifiants. En cas d'écart ou d'échec, conserver la précédente copie validée.
4. Avant toute reprise effective, tester sur une D1 distincte sans Worker connecté, rapprocher les événements Stripe de test postérieurs à l'export, invalider sessions et liens temporaires et vérifier les accès. Cette étape exige un arbitrage séparé. Aucun import distant dans ce script.

Le périmètre exclut les objets R2, les secrets et la configuration du Worker. Aucune automatisation ni rotation des archives.
