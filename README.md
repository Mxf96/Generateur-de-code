# Générateur de codes PIN et de mots de passe

Une application en français pour créer des codes aléatoires directement dans le navigateur, sur ordinateur ou sur mobile. Elle fonctionne hors ligne, sans compte, sans serveur et sans dépendance externe.

| Mode | Longueur | Par défaut | Caractères |
| --- | --- | --- | --- |
| Code PIN | 6 à 24 chiffres | 12 chiffres | Chiffres de 0 à 9 |
| Mot de passe | 8 à 64 caractères | 24 caractères | Majuscules, minuscules, chiffres et symboles au choix |

## Démarrage rapide

1. Clonez le dépôt ou téléchargez et décompressez l’archive ZIP.
2. Conservez les dossiers `scripts` et `styles` à côté du fichier HTML.
3. Ouvrez `Generateur-de-codes.html` dans un navigateur récent avec JavaScript activé.

Un **PIN de 12 chiffres** apparaît dès l’ouverture. Vous pouvez l’utiliser tel quel ou modifier les réglages.

## Utilisation

- Sélectionnez **Code PIN** ou **Mot de passe** et ajustez la longueur avec le curseur ou les boutons **−** et **+**.
- En mode **Mot de passe**, cochez au moins une catégorie. Le résultat contient au moins un caractère de chaque catégorie sélectionnée.
- Cliquez sur **Générer** pour obtenir un nouveau code avec les mêmes réglages.
- Utilisez **Masquer** ou **Afficher** pour changer la visibilité du code sans le modifier.
- Cliquez sur **Copier** pour placer le résultat dans le presse-papiers. Pour un PIN, la copie conserve les zéros en début de code et retire les espaces visuels entre les groupes de chiffres.

> [!IMPORTANT]
> Chaque changement de mode, de longueur ou de catégorie génère un nouveau code. Enregistrez le code que vous souhaitez conserver dans votre gestionnaire de mots de passe avant de modifier les réglages ou de fermer la page.

## Génération et confidentialité

Le générateur utilise `crypto.getRandomValues()` de l’API Web Crypto. Il écarte les valeurs qui favoriseraient certains caractères lors du tirage. Si l’API est indisponible, la génération s’arrête et un message s’affiche.

L’application ne transmet aucun code à un serveur et ne conserve aucun historique. Le bouton **Copier** utilise le presse-papiers du système, dont l’historique peut conserver le code même après la fermeture de la page.

## Structure du projet

| Fichier | Rôle |
| --- | --- |
| `Generateur-de-codes.html` | Structure de la page, commandes et politique de sécurité du contenu (CSP) |
| `scripts/script.js` | Génération aléatoire, validation des options, affichage et copie |
| `styles/style.css` | Mise en page, styles des composants et adaptation aux petits écrans |

## Dépannage

| Problème | Vérification |
| --- | --- |
| Le résultat reste vide et les boutons sont désactivés | Vérifiez que JavaScript est activé et que le fichier `scripts/script.js` est présent. La CSP doit autoriser son chargement avec `script-src 'self'`. |
| La page apparaît sans mise en forme | Vérifiez le chemin `styles/style.css` et la directive CSP `style-src 'self'`. |
| La copie automatique échoue | Cliquez sur **Afficher** si le code est masqué, puis sélectionnez-le et utilisez la commande **Copier** de votre appareil. |
