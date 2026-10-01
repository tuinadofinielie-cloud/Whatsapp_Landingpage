/**
 * Schéma drizzle de la base locale SQLite — reflet exact de docs/02-schema-sqlite.md.
 * Conventions : id TEXT (UUID v4), dates en TEXT ISO 8601 UTC, JSON en TEXT (validé par zod à la lecture).
 */
import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core';

export const reglages = sqliteTable('reglages', {
  cle: text('cle').primaryKey(),
  valeur: text('valeur').notNull(),
});

export const matieres = sqliteTable('matieres', {
  id: text('id').primaryKey(),
  nom: text('nom').notNull(),
  semestre: text('semestre'),
  cadre: text('cadre').notNull().default('rose'),
  sticker: text('sticker'),
  ordre: integer('ordre').notNull(),
  creeLe: text('cree_le').notNull(),
  modifieLe: text('modifie_le').notNull(),
});

export const chapitres = sqliteTable('chapitres', {
  id: text('id').primaryKey(),
  matiereId: text('matiere_id')
    .notNull()
    .references(() => matieres.id, { onDelete: 'cascade' }),
  nom: text('nom').notNull(),
  ordre: integer('ordre').notNull(),
  creeLe: text('cree_le').notNull(),
  modifieLe: text('modifie_le').notNull(),
});

export const cours = sqliteTable('cours', {
  id: text('id').primaryKey(),
  chapitreId: text('chapitre_id')
    .notNull()
    .references(() => chapitres.id, { onDelete: 'cascade' }),
  nomFichier: text('nom_fichier').notNull(),
  format: text('format').notNull(),
  statut: text('statut').notNull(),
  jobId: text('job_id'),
  erreurCode: text('erreur_code'),
  creeLe: text('cree_le').notNull(),
});

export const generationParties = sqliteTable('generation_parties', {
  id: text('id').primaryKey(),
  coursId: text('cours_id')
    .notNull()
    .references(() => cours.id, { onDelete: 'cascade' }),
  indice: integer('indice').notNull(),
  titre: text('titre'),
  statut: text('statut').notNull(),
  erreurCode: text('erreur_code'),
  recuperee: integer('recuperee').notNull().default(0),
});

export const resumes = sqliteTable('resumes', {
  id: text('id').primaryKey(),
  chapitreId: text('chapitre_id')
    .notNull()
    .references(() => chapitres.id, { onDelete: 'cascade' }),
  coursId: text('cours_id').references(() => cours.id, { onDelete: 'set null' }),
  contenu: text('contenu').notNull(),
  creeLe: text('cree_le').notNull(),
  modifieLe: text('modifie_le').notNull(),
});

export const cartes = sqliteTable(
  'cartes',
  {
    id: text('id').primaryKey(),
    chapitreId: text('chapitre_id')
      .notNull()
      .references(() => chapitres.id, { onDelete: 'cascade' }),
    coursId: text('cours_id').references(() => cours.id, { onDelete: 'set null' }),
    source: text('source').notNull(),
    recto: text('recto').notNull(),
    verso: text('verso').notNull(),
    cadre: text('cadre').notNull().default('lilas'),
    echeance: text('echeance').notNull(),
    intervalleJours: real('intervalle_jours').notNull().default(0),
    facilite: real('facilite').notNull().default(2.5),
    repetitions: integer('repetitions').notNull().default(0),
    oublis: integer('oublis').notNull().default(0),
    creeLe: text('cree_le').notNull(),
    modifieLe: text('modifie_le').notNull(),
  },
  (table) => ({
    echeanceIdx: index('cartes_echeance').on(table.echeance),
  }),
);

export const revisions = sqliteTable('revisions', {
  id: text('id').primaryKey(),
  carteId: text('carte_id')
    .notNull()
    .references(() => cartes.id, { onDelete: 'cascade' }),
  note: integer('note').notNull(),
  reviseLe: text('revise_le').notNull(),
});

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  chapitreId: text('chapitre_id')
    .notNull()
    .references(() => chapitres.id, { onDelete: 'cascade' }),
  titre: text('titre').notNull(),
  mode: text('mode').notNull(),
  creeLe: text('cree_le').notNull(),
  modifieLe: text('modifie_le').notNull(),
});

export const notePages = sqliteTable('note_pages', {
  id: text('id').primaryKey(),
  noteId: text('note_id')
    .notNull()
    .references(() => notes.id, { onDelete: 'cascade' }),
  ordre: integer('ordre').notNull(),
  contenu: text('contenu').notNull(),
});

export const exercices = sqliteTable('exercices', {
  id: text('id').primaryKey(),
  chapitreId: text('chapitre_id')
    .notNull()
    .references(() => chapitres.id, { onDelete: 'cascade' }),
  source: text('source').notNull(),
  fichierSource: text('fichier_source'),
  type: text('type').notNull(),
  niveau: text('niveau').notNull(),
  enonce: text('enonce').notNull(),
  choix: text('choix'),
  bonneReponse: integer('bonne_reponse'),
  corrige: text('corrige'),
  corrigePar: text('corrige_par').notNull(),
  creeLe: text('cree_le').notNull(),
});

export const tentatives = sqliteTable('tentatives', {
  id: text('id').primaryKey(),
  exerciceId: text('exercice_id')
    .notNull()
    .references(() => exercices.id, { onDelete: 'cascade' }),
  reponse: text('reponse'),
  resultat: text('resultat').notNull(),
  faitLe: text('fait_le').notNull(),
});

export const jobsIa = sqliteTable('jobs_ia', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  refId: text('ref_id').notNull(),
  jobIdServeur: text('job_id_serveur').notNull(),
  statut: text('statut').notNull(),
  creeLe: text('cree_le').notNull(),
});
