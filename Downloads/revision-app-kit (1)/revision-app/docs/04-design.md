# 04 — Design

Maquettes de référence : `design/*.dc.html` (styles inline lisibles). Écran ↔ fichier :
Accueil `Accueil` · Matière `Matiere` · Chapitres `NouveauChapitre` · Nouvelle matière `NouvelleMatiere` ·
Flashcards du chapitre `Main` · Révision `Revision` · Fin de révision `FinRevision` · Carte + menu ⋯ `ActionsCarte` ·
Nouvelle carte `NouvelleCarte` · Résumé `Resume` · Import / génération `Upload` · Notes `NotesListe`, `Notes` (clavier),
`NotesStylet` · Exercices `ExosMatiere`, `Exercices` (QCM), `ExoRedige` · Réglages `Parametres` · États `Etats`.
Certaines maquettes montrent des exemples de maths : le contenu réel sera du droit.

## Tokens
| Rôle | Valeur |
|---|---|
| Fond appli | `#FFF6FA` |
| Texte | `#3D2A47` · secondaire `#6B5A73` |
| Violet (action principale) | `#8E36C9` · foncé `#6E2299` · pastille `#EBD9F7` · cadre `#E4C8F7` |
| Rose (action forte) | `#C2185B` · accent `#D6338A` · pastille `#FCDCEB` · cadre `#F9C6DE` |
| Bleu ciel (cadre) | `#CFE3F7` · texte `#2F6DB3` |
| Pêche (cadre) | `#FFD9C2` · texte `#A3461A` |
| Encadrés « Étapes clés » | bordure `#B86BE6`, titre centré sur la bordure |
| Papier quadrillé | blanc + lignes `#EFE7F5` tous les 18 px → composant `<PapierQuadrille>` (motif SVG via react-native-svg ou Skia) |
| Rayons | cartes 18–22, boutons 16–20, pastilles 999 |
| Cadres | bordure épaisse 7–12 px autour des cartes/feuilles |

## Mise en page téléphone / tablette
Les maquettes sont dessinées pour tablette portrait. Elles s'adaptent selon la largeur de la fenêtre
(`useWindowDimensions`), centralisé dans un hook `useMiseEnPage()` qui renvoie `'telephone' | 'tablette'`.

| | Téléphone (< 600 dp) | Tablette (≥ 600 dp) |
|---|---|---|
| Marges écran | 16 | 40–44 |
| Grilles (matières, cartes, statistiques) | 1 colonne (statistiques : 2) | 2 colonnes (statistiques : 4) |
| Paires de boutons en bas | empilées, pleine largeur | côte à côte |
| Barres d'outils (notes, stylet) | défilement horizontal | sur une ligne |
| Titres script | 40–44 | 56–66 |
| Panneaux (import, IA, menus ⋯) | feuille du bas (bottom sheet) | panneau dans la page / menu flottant |
| Navigation principale | barre d'onglets en bas | barre d'onglets en bas |

- Les tailles de texte du contenu suivent le réglage de taille, sur les deux formats.
- Le stylet marche aussi au doigt sur téléphone (même composant, mêmes données).
- En paysage tablette, la largeur du contenu est limitée (≈ 900) et centrée.

## Typo
- Titres : **Dancing Script** 700. Contenu (cartes, notes) : **Caveat** par défaut.
- Interface (boutons, libellés) : **Nunito** 600–800.
- Réglages : police du contenu = Caveat | Nunito | **Atkinson Hyperlegible** ; taille × 0.9 / 1 / 1.25 / 1.5 ;
  option « agrandir aussi les menus ». Implémenté par `ThemeContext` + `<AppText variant="titre|contenu|ui">`.

## Accessibilité
Cibles tactiles ≥ 44 px ; contrastes ≥ 4.5:1 ; tout bouton icône a un `accessibilityLabel` ;
les couleurs de niveau (facile / moyen / difficile) diffèrent aussi en clarté.

## Stickers
Originaux uniquement (nœud rose, nœud lilas, cœur, fraise, étoile, nuage), en SVG dans `mobile/assets/stickers/`.
Aucun personnage sous licence.
