/**
 * Format des blocs de contenu — source de vérité, voir docs/01-blocs.md.
 * Utilisé par <DocRenderer>, <DocEditor>, <InkCanvas>, et exporté en JSON Schema
 * (scripts/generate-blocs-schema.ts → shared/blocs.schema.json) pour la validation côté Laravel.
 */
import { z } from 'zod';

export const COULEUR_TEXTE = ['violet', 'rose', 'noir', 'bleu'] as const;
export const CADRE = ['lilas', 'rose', 'bleu', 'peche'] as const;
export const STICKER = ['noeud_rose', 'noeud_lilas', 'coeur', 'fraise', 'etoile', 'nuage'] as const;
export const OUTIL_TRAIT = ['stylo', 'surligneur'] as const;

export const couleurTexteSchema = z.enum(COULEUR_TEXTE);
export const cadreSchema = z.enum(CADRE);
export const stickerSchema = z.enum(STICKER);

export type CouleurTexte = z.infer<typeof couleurTexteSchema>;
export type Cadre = z.infer<typeof cadreSchema>;
export type Sticker = z.infer<typeof stickerSchema>;

/** Identifiant de bloc : UUID v4, attribué côté serveur pour les blocs générés par l'IA. */
const idSchema = z.uuid();

/** Coordonnée normalisée 0–1 par rapport à la page (stickers, traits) — docs/01, règle « coordonnées normalisées ». */
const coordonneeNormaliseeSchema = z.number().min(0).max(1);

// --- Blocs simples (ceux qu'un `encadre` peut contenir) ---------------------------------------

export const blocTexteSchema = z.object({
  id: idSchema,
  type: z.literal('texte'),
  texte: z.string(),
  manuscrit: z.boolean().optional(),
  couleur: couleurTexteSchema.optional(),
});

export const blocListeSchema = z.object({
  id: idSchema,
  type: z.literal('liste'),
  items: z.array(z.string()),
  ordonnee: z.boolean().optional(),
});

export const blocFormuleSchema = z.object({
  id: idSchema,
  type: z.literal('formule'),
  texte: z.string(),
});

export const blocDefinitionSchema = z.object({
  id: idSchema,
  type: z.literal('definition'),
  terme: z.string(),
  definition: z.string(),
});

export const blocArticleSchema = z.object({
  id: idSchema,
  type: z.literal('article'),
  reference: z.string(),
  contenu: z.string(),
});

/** Union des blocs simples — un `encadre` ne contient que ça (docs/01 : « pas d'encadré dans un encadré »). */
export const blocSimpleSchema = z.discriminatedUnion('type', [
  blocTexteSchema,
  blocListeSchema,
  blocFormuleSchema,
  blocDefinitionSchema,
  blocArticleSchema,
]);

export type BlocSimple = z.infer<typeof blocSimpleSchema>;

// --- Autres blocs -------------------------------------------------------------------------------

export const blocTitreSchema = z.object({
  id: idSchema,
  type: z.literal('titre'),
  texte: z.string(),
});

export const blocEncadreSchema = z.object({
  id: idSchema,
  type: z.literal('encadre'),
  titre: z.string(),
  cadre: cadreSchema,
  enfants: z.array(blocSimpleSchema),
});

export const blocArretSchema = z.object({
  id: idSchema,
  type: z.literal('arret'),
  juridiction: z.string(),
  date: z.string().optional(),
  faits: z.string().optional(),
  solution: z.string(),
  portee: z.string().optional(),
});

export const blocStickerSchema = z.object({
  id: idSchema,
  type: z.literal('sticker'),
  nom: stickerSchema,
  x: coordonneeNormaliseeSchema,
  y: coordonneeNormaliseeSchema,
  rotation: z.number().optional(),
  taille: z.number().optional(),
});

const traitSchema = z.object({
  outil: z.enum(OUTIL_TRAIT),
  couleur: z.string(),
  epaisseur: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  // [x, y, pression] — x et y normalisés 0–1, pression 0–1.
  points: z.array(z.tuple([coordonneeNormaliseeSchema, coordonneeNormaliseeSchema, z.number().min(0).max(1)])),
});

export type Trait = z.infer<typeof traitSchema>;

export const blocDessinSchema = z.object({
  id: idSchema,
  type: z.literal('dessin'),
  traits: z.array(traitSchema),
});

/** Union discriminée de tous les types de bloc connus de cette version de l'appli. */
export const blocConnuSchema = z.discriminatedUnion('type', [
  blocTitreSchema,
  blocTexteSchema,
  blocListeSchema,
  blocFormuleSchema,
  blocEncadreSchema,
  blocDefinitionSchema,
  blocArticleSchema,
  blocArretSchema,
  blocStickerSchema,
  blocDessinSchema,
]);

export type BlocConnu = z.infer<typeof blocConnuSchema>;

export const TYPES_BLOCS_CONNUS = [
  'titre',
  'texte',
  'liste',
  'formule',
  'encadre',
  'definition',
  'article',
  'arret',
  'sticker',
  'dessin',
] as const;

/**
 * Un bloc de type inconnu : forme minimale valide (id + type), mais `type` n'est **pas** l'un des
 * types connus. Permet au schéma Doc d'accepter un document contenant un type ajouté dans une
 * version plus récente de l'appli sans faire échouer tout le document — il sera simplement ignoré
 * au rendu (docs/01, règle « type inconnu »).
 */
export const blocInconnuSchema = z
  .object({ id: idSchema, type: z.string() })
  .loose()
  .refine((bloc) => !(TYPES_BLOCS_CONNUS as readonly string[]).includes(bloc.type), {
    message: 'Ce type de bloc est connu : il doit respecter son schéma strict, pas celui des blocs inconnus.',
  });

export type BlocInconnu = z.infer<typeof blocInconnuSchema>;

/**
 * Un bloc du document : soit un bloc connu (validé strictement), soit un bloc d'un type inconnu
 * (accepté tel quel pour compatibilité ascendante, ignoré au rendu).
 */
export const blocSchema = z.union([blocConnuSchema, blocInconnuSchema]);

export type Bloc = z.infer<typeof blocSchema>;

export const docSchema = z.object({
  version: z.literal(1),
  blocs: z.array(blocSchema),
});

export type Doc = z.infer<typeof docSchema>;

/** Garde de type : un bloc est-il d'un type connu par cette version de l'appli ? */
export function estBlocConnu(bloc: Bloc): bloc is BlocConnu {
  return (TYPES_BLOCS_CONNUS as readonly string[]).includes(bloc.type);
}

/** Ne garde que les blocs de types connus, dans l'ordre — à utiliser avant le rendu d'un Doc. */
export function blocsConnus(doc: Doc): BlocConnu[] {
  return doc.blocs.filter(estBlocConnu);
}
