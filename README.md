# Mes Terres

Jeu mobile (Expo / React Native) : une carte de Paris découpée en parcelles à acheter. Aucun argent réel.

## État actuel

- Carte de Paris épurée (rues et noms) — MapLibre avec le fond libre OpenFreeMap (données OpenStreetMap), sans compte ni clé.
- Toute la France métropolitaine (Corse comprise) découpée en parcelles d'environ 100 m × 100 m ; la grille est dessinée autour de la zone visible quand on zoome — `src/parcels.ts`. Contour du pays : Natural Earth 1:10m (domaine public) — `src/france.ts`.
- Toucher une parcelle : elle s'entoure et une bulle « Acheter » apparaît (pas de prix pour l'instant).
- 3 boutons en bas : Carte, Mes parcelles, Boutique (les deux derniers ne font encore rien).

## Tester sur Android

Le jeu n'utilise pas Expo Go (MapLibre n'y est pas inclus) : on installe un APK fabriqué par Expo.

```bash
npx eas-cli build -p android --profile preview   # nouvel APK (seulement si les modules natifs changent)
npx eas-cli update --channel preview -m "..."    # mise à jour du code, récupérée au lancement de l'appli
```
