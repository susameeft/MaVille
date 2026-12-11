# Mes Terres

Jeu mobile (Expo / React Native) : une carte de Paris découpée en parcelles à acheter. Aucun argent réel.

## État actuel

- Carte de Paris épurée (rues et noms, sans commerces ni transports) — `react-native-maps`.
- Paris découpé en parcelles d'environ 100 m × 100 m (grille visible quand on zoome) — `src/parcels.ts`.
- Toucher une parcelle : elle s'entoure et une bulle « Acheter » apparaît (pas de prix pour l'instant).
- 3 boutons en bas : Carte, Mes parcelles, Boutique (les deux derniers ne font encore rien).

## Développement

```bash
npm install
npx expo start
```
