# Appli de révision — contexte projet

Appli de révision pour une étudiante en **droit**, sur **tablette et téléphone** (portrait et paysage).
Le développeur teste sur un **téléphone Android** et un **émulateur tablette** : les deux doivent marcher dès la phase 0.
Elle importe ses cours (PDF, Word, PowerPoint), l'IA en tire des résumés, des flashcards et des exercices,
et elle prend ses propres notes (clavier ou stylet) et crée ses propres cartes, rangées par matière et chapitre.

## Règles non négociables
- **Hors ligne d'abord** : tout le contenu vit dans SQLite sur la tablette. Seule la génération IA passe par Internet.
- **Pas de compte, pas d'inscription.** Le prénom est un simple réglage local.
- **Un seul format de contenu** pour cartes, notes, résumés et exercices : voir `docs/01-blocs.md`.
  L'IA, l'éditeur et le rendu utilisent exactement ce format. Ne jamais inventer un format parallèle.
- **Tout texte passe par `<AppText>`** (jamais `<Text>` direct) pour respecter la police et la taille choisies.
- **Responsive** : chaque écran suit les règles de mise en page de `docs/04-design.md` (téléphone / tablette).
- La clé de l'API IA reste **uniquement** sur le serveur Laravel.
- Interface en français, ton doux et encourageant (tutoiement).

## Stack
- `mobile/` : React Native + Expo (TypeScript strict), expo-router, expo-sqlite + drizzle-orm, zustand,
  zod, @shopify/react-native-skia (stylet), polices via @expo-google-fonts.
- `backend/` : Laravel (API seule), déployé sur Laravel Cloud, queues pour la génération.
- `shared/` : schéma JSON des blocs, généré depuis le schéma zod du mobile, utilisé par Laravel pour valider l'IA.

## Specs (à lire avant de coder une fonctionnalité)
- `docs/01-blocs.md` — format des blocs de contenu
- `docs/02-schema-sqlite.md` — base locale
- `docs/03-api.md` — contrat API Laravel + prompts IA
- `docs/04-design.md` — tokens visuels, polices, composants
- `docs/05-plan.md` — phases, critères de fin, ordre de travail
- `design/*.dc.html` — maquettes de référence (HTML + styles inline). Ce sont des références visuelles,
  pas du code à réutiliser : en extraire couleurs, tailles, textes et structure.

## Façon de travailler
- Une phase de `docs/05-plan.md` à la fois. Ne pas commencer la suivante tant que les critères de fin ne passent pas.
- Petits commits, message en français.
- Si une spec est ambiguë ou contradictoire : s'arrêter et demander, ne pas improviser.
- Après chaque phase, lancer l'agent `relecteur` sur les fichiers modifiés.
