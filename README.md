# Tavern to Crown

Jeu de taverne médiéval fantasy en pixel art HD. Joue avec des pièces virtuelles, gagne en renommée et débloque des titres, des tables et des équipements.

## Jouer en local

Exécuter `python -m http.server 8000` à la racine du dépôt puis ouvrir `http://localhost:8000/`.

| Titre | Renommée | Tables qui s’ouvrent |
| --- | ---: | --- |
| Sans-titre | 0 | Dé, Mines |
| Habitué | 100 | Plinko |
| Favori des guildes | 300 | Blackjack, Feu follet |
| Invité de la cour | 650 | Roulette, Rouleaux runiques |
| Chevalier | 900 | Titre |
| Baron | 1 250 | Titre |
| Comte | 1 700 | Titre |
| Duc | 2 300 | Titre |
| Régent | 3 100 | Titre |
| Souverain | 4 200 | Titre final |

Une manche terminée rapporte 5 points de renommée, ou 15 pour une victoire nette. Les gants d’Habitué offrent une relance au Dé par jour. La broche des guildes accorde une pièce supplémentaire par manche gagnante lorsqu’elle est équipée.

## Interface

- Format portrait sans défilement, avec navigation **Tables · Héros · Options**.
- **Héros** affiche le mannequin et les emplacements Tenue, Gants et Broche.
- L’historique s’ouvre depuis **Tables**. Les options permettent de régler les sons et les animations de gain.
- La [maquette visuelle](docs/maquette-tavern-to-crown.webp) sert de référence. Le [prototype d’origine](prototype/index.html), sous le nom Pixel Jackpot Casino, est conservé comme base de reprise.

## Compte et sauvegarde

La progression est enregistrée dans le navigateur. Sur la version GitHub Pages, **Options → Se connecter avec Google** utilise le compte Firebase de la Bibliothèque Noctiloom Studio.

- À la première connexion, une partie locale peut alimenter le compte vide. Sur un autre appareil, la partie du compte est reprise automatiquement si la partie locale est vierge.
- Si les deux sauvegardes ont divergé, choisis celle à reprendre dans **Options**. Une copie de la progression remplacée reste téléchargeable.
- Les sauvegardes de comptes distincts sont conservées séparément sur l’appareil. Les sons et animations restent des réglages locaux.

Pour transférer une partie de l’aperçu ChatGPT vers GitHub Pages, utilise **Exporter la partie** dans l’aperçu puis **Importer une partie** dans la version publique, avant la connexion Google.

Le raccordement des succès à la Bibliothèque Noctiloom Studio reste à intégrer.

Les mises et gains sont exclusivement virtuels et sans valeur monétaire.
