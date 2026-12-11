# Mes Terres

Jeu mobile de gestion (Expo / React Native) : on achète des parcelles de terrain qui rapportent des pièces chaque seconde. Plus on a de terrains, plus on gagne. Aucun argent réel.

## Contenu de la version actuelle

- 5 zones (Prairie, Champs, Forêt, Lac, Montagne) de 6 parcelles ; chaque parcelle achetée rend la suivante 25 % plus chère.
- Une zone se débloque quand on possède 3 parcelles de la précédente.
- Revenus en continu, gains hors ligne (jusqu'à 4 h), sauvegarde automatique sur le téléphone.
- Pubs **simulées** : pièces gratuites (3 min de revenus) et revenus x2 pendant 5 min (cumulable jusqu'à 30 min), délai de 30 s entre deux pubs ; doubler les gains hors ligne.
- Appui long sur « MES TERRES » : recommencer la partie (pour les tests).

Tous les réglages d'équilibrage sont dans `src/game.ts`.

## Développement

```bash
npm install
npx expo start
```
