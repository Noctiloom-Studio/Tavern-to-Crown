# Tavern to Crown

Tavern to Crown est un jeu de taverne médiéval fantasy en pixel art HD. Joue avec des pièces virtuelles, gagne en renommée et débloque des titres, des tables et des équipements.

## Progression

| Salle | Jeux |
| --- | --- |
| Taverne | Dé, Mines, Plinko |
| Maison des guildes | Blackjack, Crash |
| Cour royale | Roulette, Rouleaux runiques |

Dé et Mines sont disponibles au départ. Le titre **Habitué** débloque Plinko. Les titres suivants ouvrent les autres salles. Chaque salle affiche jusqu’à quatre jeux à la fois.

## Interface

- Format portrait sans défilement sur mobile, tablette et PC.
- Navigation **Tables · Héros · Options**. L’historique des parties s’ouvre depuis **Tables**.
- **Héros** présente un mannequin en bois et les emplacements Tenue, Gants et Broche. Les effets des objets sont indiqués avant de jouer.
- Le nom du jeu apparaît à l’écran titre. En jeu, le bandeau affiche le solde, le rang et la renommée. Les gains remontent vers les compteurs, avec un affichage fixe lorsque les animations sont désactivées.

## Compte et sauvegarde

L’intégration prévue utilise la connexion Google via Firebase Authentication et une sauvegarde liée au compte. Les succès validés côté serveur pourront s’afficher dans le profil de la Bibliothèque Noctiloom Studio après raccordement des comptes.

Les mises et gains sont exclusivement virtuels. Ils ne sont ni achetables ni échangeables contre de l’argent réel.

## État du projet

La [maquette visuelle](docs/maquette-tavern-to-crown.webp) sert de référence pour les écrans. Le [prototype d’origine](prototype/index.html), sous le nom Pixel Jackpot Casino, conserve les sept jeux et la présentation portrait sans défilement. Les écrans, la progression et les services décrits ci-dessus restent à intégrer à Tavern to Crown.

Pour ouvrir le menu titre, exécuter `python -m http.server 8000` à la racine du dépôt, puis ouvrir `http://localhost:8000/`. **Jouer** ouvre le prototype et **Options** permet de régler les effets sonores.
