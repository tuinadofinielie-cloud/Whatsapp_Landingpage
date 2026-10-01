# 05 — Plan de réalisation

Chaque phase : un prompt à donner à Claude Code, et des critères de fin à vérifier **sur le téléphone ET
sur un émulateur tablette** (Android Studio, profil « Pixel Tablet ») avant de passer à la suite.

---

## Phase 0 — Fondations
**Prompt :**
> Lis CLAUDE.md et tous les fichiers de docs/. Crée `mobile/` (Expo, TypeScript strict, expo-router) avec :
> drizzle + expo-sqlite et la migration initiale de docs/02, le schéma zod des blocs de docs/01 dans
> `src/contenu/schema.ts`, le script qui génère `shared/blocs.schema.json`, le `ThemeContext`, `<AppText>`,
> les polices, `<PapierQuadrille>`, le hook `useMiseEnPage()` et un écran de démo qui affiche les tokens de docs/04
> et change de mise en page entre téléphone et tablette. Utilise l'agent mobile-dev.

**Fini quand :** l'appli démarre sur le téléphone et sur l'émulateur tablette ; l'écran de démo passe d'une à deux colonnes ; changer police/taille dans l'écran de démo change tout le texte ;
`shared/blocs.schema.json` est généré ; tests du schéma zod verts.

## Phase 1 — Matières, chapitres, prénom (hors ligne)
Écrans : Accueil (+ état vide), Nouvelle matière, Matière, Chapitres, menu ⋯ + confirmation de suppression.
**Fini quand :** créer / renommer / réordonner / supprimer une matière et un chapitre fonctionne en mode avion,
survit à un redémarrage ; le prénom se règle d'un tap sur « Coucou toi ! ».

## Phase 2 — Contenu : rendu, éditeur, cartes manuelles, notes clavier
`<DocRenderer>`, `<DocEditor>`, Nouvelle carte, Flashcards du chapitre, Liste des notes, Note clavier, stickers.
**Fini quand :** chaque type de bloc de docs/01 s'affiche ; un bloc inconnu est ignoré sans crash ;
une note avec stickers s'affiche identique en portrait et en paysage.

## Phase 3 — Révision
`src/revision/sm2.ts` + tests, écran Révision (retourner la carte, 3 notes), Fin de révision, « Rien à réviser ».
**Fini quand :** tests SM-2 verts ; une carte notée « à revoir » revient dans la même session ;
les compteurs de l'accueil sont justes.

## Phase 4 — Backend Laravel
`backend/` : routes et format d'erreur de docs/03, authentification appareil, extraction PDF/DOCX/PPTX,
jobs par partie, appel IA en tool use validé contre `shared/blocs.schema.json`, purge planifiée.
Utilise l'agent backend-dev.
**Fini quand :** tests Feature sur chaque route (IA simulée) ; un vrai PDF de droit donne résumé + cartes valides ;
un PDF scanné renvoie `texte_introuvable`.

## Phase 5 — Import de cours côté mobile
Écran Import, envoi, polling, affichage progressif par partie, reprise après fermeture (`jobs_ia`),
états hors ligne et erreurs (« Réessayer » par partie).
**Fini quand :** on peut réviser les premières cartes pendant que la suite se génère ; tuer l'appli pendant
la génération puis la rouvrir récupère tout.

## Phase 6 — Exercices
Écran Exercices de la matière, import d'exos, « Trouver des exos avec l'IA », QCM, exercice rédigé + corrigé,
avis de l'IA, tentatives.
**Fini quand :** chaque type d'exercice s'ouvre dans le bon écran ; un corrigé IA affiche « à vérifier ».

## Phase 7 — Notes au stylet
`<InkCanvas>` (Skia) : stylo, surligneur, gomme, lasso, couleurs, épaisseurs, annuler/rétablir, pages, stickers.
**Fini quand :** traits fluides au stylet ; la note se rouvre à l'identique dans les deux orientations.

## Phase 8 — Réglages, sauvegarde, finitions
Réglages complets, export/restauration (test aller-retour), relecture accessibilité, build APK de test.
**Fini quand :** sauvegarde → réinstallation → restauration rend exactement les mêmes données.
