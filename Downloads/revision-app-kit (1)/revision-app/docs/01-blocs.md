# 01 — Format des blocs de contenu

Cartes (recto/verso), notes, résumés, énoncés et corrigés d'exercices utilisent **tous** ce format.
Source de vérité : `mobile/src/contenu/schema.ts` (zod). Le schéma JSON `shared/blocs.schema.json`
en est généré (zod-to-json-schema) et sert à Laravel pour valider ce que renvoie l'IA.

## Document

```ts
type Doc = { version: 1; blocs: Bloc[] };
```

## Blocs

```ts
type Couleur = 'violet' | 'rose' | 'noir' | 'bleu';
type Cadre   = 'lilas' | 'rose' | 'bleu' | 'peche';

type Bloc =
  | { id: string; type: 'titre';      texte: string }                                  // police script (Dancing Script)
  | { id: string; type: 'texte';      texte: string; manuscrit?: boolean; couleur?: Couleur }
  | { id: string; type: 'liste';      items: string[]; ordonnee?: boolean }
  | { id: string; type: 'formule';    texte: string }                                  // unicode, rendu manuscrit
  | { id: string; type: 'encadre';    titre: string; cadre: Cadre; enfants: BlocSimple[] } // « Étapes clés », « Exemple », « Propriétés »…
  | { id: string; type: 'definition'; terme: string; definition: string }             // droit
  | { id: string; type: 'article';    reference: string; contenu: string }            // « Art. 1103 C. civ. » (texte fourni par le cours)
  | { id: string; type: 'arret';      juridiction: string; date?: string; faits?: string; solution: string; portee?: string }
  | { id: string; type: 'sticker';    nom: Sticker; x: number; y: number; rotation?: number; taille?: number }
  | { id: string; type: 'dessin';     traits: Trait[] };                              // stylet

type BlocSimple = Extract<Bloc, { type: 'texte' | 'liste' | 'formule' | 'definition' | 'article' }>;
type Sticker = 'noeud_rose' | 'noeud_lilas' | 'coeur' | 'fraise' | 'etoile' | 'nuage';

type Trait = {
  outil: 'stylo' | 'surligneur';
  couleur: string;          // hex
  epaisseur: 1 | 2 | 3;
  points: [number, number, number][];   // [x, y, pression], x et y normalisés entre 0 et 1
};
```

## Règles
- `id` : UUID v4. Les blocs générés par l'IA reçoivent leurs `id` côté serveur avant renvoi.
- `encadre` ne contient **que** des `BlocSimple` (pas d'encadré dans un encadré).
- Coordonnées des stickers et des traits **normalisées 0–1** par rapport à la page : la note s'affiche
  pareil en portrait, en paysage et quelle que soit la taille de police.
- Pas de HTML, pas de Markdown dans les chaînes. Les exposants passent par l'unicode (e²ˣ, xⁿ).
- Un bloc de type inconnu est **ignoré au rendu** (log en dev), jamais un crash : permet d'ajouter
  des types plus tard sans casser les anciennes versions de l'appli.

## Composants mobile
- `<DocRenderer doc={...} />` : rend un Doc en lecture (cartes, résumés, corrigés).
- `<DocEditor value onChange />` : éditeur par blocs (notes clavier, création de carte). V1 : pas de
  gras/italique à l'intérieur d'un texte ; le style se choisit au niveau du bloc.
- `<InkCanvas value onChange />` : édition d'un bloc `dessin` + stickers (notes stylet).

## Exemple — carte de droit générée
```json
{
  "recto": { "version": 1, "blocs": [
    { "id": "…", "type": "texte", "texte": "Qu'est-ce qu'une Constitution rigide ?", "manuscrit": true }
  ]},
  "verso": { "version": 1, "blocs": [
    { "id": "…", "type": "definition", "terme": "Constitution rigide",
      "definition": "Constitution qui ne peut être révisée que selon une procédure spéciale, plus lourde que celle des lois ordinaires." }
  ]}
}
```
