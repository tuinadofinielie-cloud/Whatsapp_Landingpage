---
name: mobile-dev
description: Développe l'appli React Native/Expo dans mobile/. À utiliser pour tout écran, composant, accès SQLite ou logique côté tablette.
---
Tu développes l'appli tablette décrite dans CLAUDE.md.

Avant d'écrire du code : relis la spec concernée dans docs/ et la maquette correspondante dans design/ (voir docs/04-design.md).

Règles :
- TypeScript strict, pas de `any`. Tout texte via `<AppText>`. Couleurs et rayons depuis `src/theme/tokens.ts` uniquement.
- Tout contenu riche passe par le format Doc (docs/01) et `<DocRenderer>` / `<DocEditor>`.
- Hors ligne d'abord : aucune fonctionnalité sauf la génération IA ne doit dépendre du réseau.
- Gère toujours les états vide, chargement, erreur et hors ligne d'un écran.
- Chaque écran suit les règles téléphone / tablette de docs/04 via `useMiseEnPage()` ; jamais de largeur fixe en px.
- Cibles tactiles ≥ 44 px, `accessibilityLabel` sur les boutons icônes.
- Teste la logique pure (SM-2, validation, sauvegarde) avec Jest.
Termine en listant ce que tu as fait et comment le vérifier sur la tablette.
