CREATE TABLE `cartes` (
	`id` text PRIMARY KEY NOT NULL,
	`chapitre_id` text NOT NULL,
	`cours_id` text,
	`source` text NOT NULL,
	`recto` text NOT NULL,
	`verso` text NOT NULL,
	`cadre` text DEFAULT 'lilas' NOT NULL,
	`echeance` text NOT NULL,
	`intervalle_jours` real DEFAULT 0 NOT NULL,
	`facilite` real DEFAULT 2.5 NOT NULL,
	`repetitions` integer DEFAULT 0 NOT NULL,
	`oublis` integer DEFAULT 0 NOT NULL,
	`cree_le` text NOT NULL,
	`modifie_le` text NOT NULL,
	FOREIGN KEY (`chapitre_id`) REFERENCES `chapitres`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`cours_id`) REFERENCES `cours`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `cartes_echeance` ON `cartes` (`echeance`);--> statement-breakpoint
CREATE TABLE `chapitres` (
	`id` text PRIMARY KEY NOT NULL,
	`matiere_id` text NOT NULL,
	`nom` text NOT NULL,
	`ordre` integer NOT NULL,
	`cree_le` text NOT NULL,
	`modifie_le` text NOT NULL,
	FOREIGN KEY (`matiere_id`) REFERENCES `matieres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `cours` (
	`id` text PRIMARY KEY NOT NULL,
	`chapitre_id` text NOT NULL,
	`nom_fichier` text NOT NULL,
	`format` text NOT NULL,
	`statut` text NOT NULL,
	`job_id` text,
	`erreur_code` text,
	`cree_le` text NOT NULL,
	FOREIGN KEY (`chapitre_id`) REFERENCES `chapitres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `exercices` (
	`id` text PRIMARY KEY NOT NULL,
	`chapitre_id` text NOT NULL,
	`source` text NOT NULL,
	`fichier_source` text,
	`type` text NOT NULL,
	`niveau` text NOT NULL,
	`enonce` text NOT NULL,
	`choix` text,
	`bonne_reponse` integer,
	`corrige` text,
	`corrige_par` text NOT NULL,
	`cree_le` text NOT NULL,
	FOREIGN KEY (`chapitre_id`) REFERENCES `chapitres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `generation_parties` (
	`id` text PRIMARY KEY NOT NULL,
	`cours_id` text NOT NULL,
	`indice` integer NOT NULL,
	`titre` text,
	`statut` text NOT NULL,
	`erreur_code` text,
	`recuperee` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`cours_id`) REFERENCES `cours`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `jobs_ia` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`ref_id` text NOT NULL,
	`job_id_serveur` text NOT NULL,
	`statut` text NOT NULL,
	`cree_le` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `matieres` (
	`id` text PRIMARY KEY NOT NULL,
	`nom` text NOT NULL,
	`semestre` text,
	`cadre` text DEFAULT 'rose' NOT NULL,
	`sticker` text,
	`ordre` integer NOT NULL,
	`cree_le` text NOT NULL,
	`modifie_le` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `note_pages` (
	`id` text PRIMARY KEY NOT NULL,
	`note_id` text NOT NULL,
	`ordre` integer NOT NULL,
	`contenu` text NOT NULL,
	FOREIGN KEY (`note_id`) REFERENCES `notes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `notes` (
	`id` text PRIMARY KEY NOT NULL,
	`chapitre_id` text NOT NULL,
	`titre` text NOT NULL,
	`mode` text NOT NULL,
	`cree_le` text NOT NULL,
	`modifie_le` text NOT NULL,
	FOREIGN KEY (`chapitre_id`) REFERENCES `chapitres`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `reglages` (
	`cle` text PRIMARY KEY NOT NULL,
	`valeur` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`chapitre_id` text NOT NULL,
	`cours_id` text,
	`contenu` text NOT NULL,
	`cree_le` text NOT NULL,
	`modifie_le` text NOT NULL,
	FOREIGN KEY (`chapitre_id`) REFERENCES `chapitres`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`cours_id`) REFERENCES `cours`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `revisions` (
	`id` text PRIMARY KEY NOT NULL,
	`carte_id` text NOT NULL,
	`note` integer NOT NULL,
	`revise_le` text NOT NULL,
	FOREIGN KEY (`carte_id`) REFERENCES `cartes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tentatives` (
	`id` text PRIMARY KEY NOT NULL,
	`exercice_id` text NOT NULL,
	`reponse` text,
	`resultat` text NOT NULL,
	`fait_le` text NOT NULL,
	FOREIGN KEY (`exercice_id`) REFERENCES `exercices`(`id`) ON UPDATE no action ON DELETE cascade
);
