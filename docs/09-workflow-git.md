# Workflow Git de l'équipe

Règles simples pour travailler à deux sur le même dépôt sans se gêner.

## Vocabulaire

- **Dépôt** : le dossier du projet, avec tout son historique.
- **Branche** : une copie de travail parallèle. On y fait un sujet à la fois sans toucher à `main`.
- **Commit** : une sauvegarde de l'état du projet, avec un message qui dit ce qui a changé.
- **Pull request (PR)** : une demande de fusion d'une branche dans `main`. L'autre membre la relit avant.
- **Merge** : la fusion d'une branche dans `main`.
- **Squash and merge** : la fusion qui écrase tous les commits de la branche en un seul dans `main`.

## Les règles

1. **`main` est protégé.** On ne commite jamais dessus directement. Tout passe par une PR relue et approuvée par l'autre membre.
2. **Une branche = un sujet = une PR.** Noms de branche : `feat/...` (fonctionnalité), `fix/...` (correction), `docs/...` (documentation), `chore/...` (entretien).
3. **Commits propres.** Format `type: description`, en français, à l'impératif, sans emoji. Exemple : `feat: ajoute l'écran des photos`. Un commit par sujet.
4. **Toujours "Squash and merge"**, puis on supprime la branche. Une PR = une ligne dans l'historique de `main`.
5. **Après un merge, on repart de `main`.** On ne continue jamais sur l'ancienne branche (voir plus bas).
6. **Jamais de force-push** (`git push --force`). Jamais de mot de passe, de token ou de clé dans le dépôt.
7. **On ne modifie pas le travail de l'autre sans le prévenir.** Chacun a ses dossiers :
   - Paul : `src/services`, `src/types`, `api`
   - Samy : `src/app`, `src/components`, `src/features`, `src/theme`
   - Si l'un a besoin d'un changement chez l'autre, il le demande. On adapte d'abord son propre code au contrat de l'autre.

## Le cycle d'une tâche

1. Partir de `main` à jour et créer la branche :

        git switch main
        git pull
        git switch -c feat/ma-fonctionnalite

2. Travailler, puis vérifier le code et sauvegarder :

        npx tsc --noEmit
        git add -A
        git commit -m "feat: ajoute ma fonctionnalité"

3. Envoyer la branche sur GitHub :

        git push -u origin feat/ma-fonctionnalite

4. Ouvrir la PR sur GitHub (base `main`), avec un titre et une description en français, et demander la relecture de l'autre.
5. L'autre relit et approuve. On fait **Squash and merge**, puis **Delete branch**.
6. Revenir à l'étape 1 pour la tâche suivante, depuis `main`.

## Après un merge : les 4 gestes

    git switch main
    git pull
    git branch -D ancienne-branche
    git switch -c nouvelle-branche

`-D` (en majuscule) est nécessaire après un squash : Git ne voit pas la branche comme "déjà fusionnée".

## Pourquoi on repart de `main` (le cas de la PR #20)

Un squash ne garde pas les commits d'origine : il crée **un nouveau commit** dans `main` qui contient la même chose. Si on continue sur l'ancienne branche, elle contient encore les commits d'origine. Git les voit alors comme des changements différents qui créent les mêmes fichiers : c'est un **conflit**, même si le contenu est identique.

Notre cas : la PR #17 a été fusionnée en squash, puis la branche `feat/api-donnees` a continué. La PR #20 contenait donc les anciens commits en double et ne pouvait pas être fusionnée.

La réparation, sans force-push : une nouvelle branche depuis `main`, et on recopie seulement le commit utile.

    git fetch origin
    git switch -c feat/duree-prevue origin/main
    git cherry-pick <numéro-du-commit>
    git push -u origin feat/duree-prevue

## Avant d'ouvrir une PR

- `npx tsc --noEmit` n'affiche rien.
- Le nombre de commits et de fichiers affiché par GitHub correspond à ce qu'on a fait. Beaucoup trop de fichiers = anciens commits en double.
- Aucun fichier de l'autre membre n'est modifié (sinon, le dire dans la description).
- Le titre et la description sont en français, sans emoji.
- Pas de secret, pas de fichier inutile (par exemple `.env`, `node_modules`).

## Si Git ouvre un éditeur (nano)

Git demande parfois un message pour une fusion. Pour valider : `Ctrl + O`, `Entrée`, puis `Ctrl + X`.
