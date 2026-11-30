# Ma Ville

Jeu mobile de gestion de ville en 3D (vue isométrique), inspiré du principe « un clic = un habitant ».

## Lancer le jeu

Ouvrir `index.html` dans un navigateur récent (connexion Internet nécessaire : Three.js et la police Fredoka sont chargés depuis un CDN).

## Principe

- Toucher la carte : +1 habitant disponible.
- Construire une maison occupe des habitants disponibles ; les maisons rapportent de l'argent (par minute, y compris hors ligne, plafonné à 12 h).
- Maisons améliorables jusqu'au niveau 5, uniquement sur les terrains au bord d'une route ; le cœur des pâtés devient des parcs.
- Améliorations : Eau, Électricité, Tourisme, Transports, Logistique, routes (terre → goudron → avenue), aéroport (bâtiment spécial).
- Chantiers avec minuteur (2 emplacements), accélérables par une pub (simulée) ou des diamants, gratuits sous 5 min (7 avec Logistique).
- Niveau de compte avec expérience, diamants gagnés à chaque niveau, boutique (packs gratuits en version de test).
- Carte unique par joueur (graine aléatoire), cycle jour/nuit et pluie aléatoire.

## État

Prototype en un seul fichier (`index.html`), sauvegarde dans le navigateur (`localStorage`).
Prochaines étapes envisagées : découpage en modules TypeScript, serveur (Supabase), appli Android/iOS (Capacitor).
