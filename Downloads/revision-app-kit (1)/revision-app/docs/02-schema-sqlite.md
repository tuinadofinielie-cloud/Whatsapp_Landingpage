# 02 — Base locale SQLite (expo-sqlite + drizzle-orm)

Conventions : `id` TEXT (UUID v4), dates en TEXT ISO 8601 UTC, JSON en TEXT validé par zod à la lecture.
Suppressions **définitives** (`ON DELETE CASCADE`), précédées d'une confirmation dans l'UI.
Migrations drizzle versionnées dans `mobile/src/db/migrations`.

```sql
CREATE TABLE reglages (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL);
-- cles : prenom, police ('caveat'|'nunito'|'atkinson'), taille (0.9|1|1.25|1.5),
--        taille_ui ('0'|'1'), derniere_sauvegarde, appareil_token

CREATE TABLE matieres (
  id TEXT PRIMARY KEY, nom TEXT NOT NULL, semestre TEXT,          -- 'S1'|'S2'|'Annuelle'
  cadre TEXT NOT NULL DEFAULT 'rose', sticker TEXT, ordre INTEGER NOT NULL,
  cree_le TEXT NOT NULL, modifie_le TEXT NOT NULL
);

CREATE TABLE chapitres (
  id TEXT PRIMARY KEY, matiere_id TEXT NOT NULL REFERENCES matieres(id) ON DELETE CASCADE,
  nom TEXT NOT NULL, ordre INTEGER NOT NULL, cree_le TEXT NOT NULL, modifie_le TEXT NOT NULL
);

CREATE TABLE cours (                         -- fichiers importés
  id TEXT PRIMARY KEY, chapitre_id TEXT NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  nom_fichier TEXT NOT NULL, format TEXT NOT NULL,                -- 'pdf'|'docx'|'pptx'
  statut TEXT NOT NULL,                                           -- 'envoi'|'generation'|'pret'|'erreur'
  job_id TEXT, erreur_code TEXT, cree_le TEXT NOT NULL
);

CREATE TABLE generation_parties (            -- suivi partie par partie (reprise après fermeture)
  id TEXT PRIMARY KEY, cours_id TEXT NOT NULL REFERENCES cours(id) ON DELETE CASCADE,
  indice INTEGER NOT NULL, titre TEXT, statut TEXT NOT NULL,      -- 'attente'|'en_cours'|'pret'|'erreur'
  erreur_code TEXT, recuperee INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE resumes (
  id TEXT PRIMARY KEY, chapitre_id TEXT NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  cours_id TEXT REFERENCES cours(id) ON DELETE SET NULL,
  contenu TEXT NOT NULL,                                          -- Doc
  cree_le TEXT NOT NULL, modifie_le TEXT NOT NULL
);

CREATE TABLE cartes (
  id TEXT PRIMARY KEY, chapitre_id TEXT NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  cours_id TEXT REFERENCES cours(id) ON DELETE SET NULL,
  source TEXT NOT NULL,                                           -- 'ia'|'moi' (passe à 'moi' si elle modifie une carte IA)
  recto TEXT NOT NULL, verso TEXT NOT NULL, cadre TEXT NOT NULL DEFAULT 'lilas',
  -- répétition espacée (SM-2 simplifié, voir plus bas)
  echeance TEXT NOT NULL, intervalle_jours REAL NOT NULL DEFAULT 0,
  facilite REAL NOT NULL DEFAULT 2.5, repetitions INTEGER NOT NULL DEFAULT 0, oublis INTEGER NOT NULL DEFAULT 0,
  cree_le TEXT NOT NULL, modifie_le TEXT NOT NULL
);
CREATE INDEX cartes_echeance ON cartes(echeance);

CREATE TABLE revisions (
  id TEXT PRIMARY KEY, carte_id TEXT NOT NULL REFERENCES cartes(id) ON DELETE CASCADE,
  note INTEGER NOT NULL,                                          -- 1 = à revoir, 3 = moyen, 5 = facile
  revise_le TEXT NOT NULL
);

CREATE TABLE notes (
  id TEXT PRIMARY KEY, chapitre_id TEXT NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  titre TEXT NOT NULL, mode TEXT NOT NULL,                        -- 'clavier'|'stylet'
  cree_le TEXT NOT NULL, modifie_le TEXT NOT NULL
);
CREATE TABLE note_pages (
  id TEXT PRIMARY KEY, note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  ordre INTEGER NOT NULL, contenu TEXT NOT NULL                   -- Doc (clavier : 1 page ; stylet : 1 bloc 'dessin' + stickers par page)
);

CREATE TABLE exercices (
  id TEXT PRIMARY KEY, chapitre_id TEXT NOT NULL REFERENCES chapitres(id) ON DELETE CASCADE,
  source TEXT NOT NULL,                                           -- 'import'|'ia'
  fichier_source TEXT,
  type TEXT NOT NULL,              -- 'qcm'|'cas_pratique'|'question_cours'|'commentaire_arret'|'dissertation'
  niveau TEXT NOT NULL,            -- 'facile'|'moyen'|'difficile'
  enonce TEXT NOT NULL,            -- Doc
  choix TEXT, bonne_reponse INTEGER,                              -- QCM uniquement (choix = JSON string[])
  corrige TEXT,                    -- Doc, nullable
  corrige_par TEXT NOT NULL,       -- 'prof'|'ia'|'aucun'  ('ia' => afficher « à vérifier »)
  cree_le TEXT NOT NULL
);

CREATE TABLE tentatives (
  id TEXT PRIMARY KEY, exercice_id TEXT NOT NULL REFERENCES exercices(id) ON DELETE CASCADE,
  reponse TEXT,                    -- indice choisi (QCM) ou texte rédigé
  resultat TEXT NOT NULL,          -- 'correct'|'incorrect' (QCM) ; 'rate'|'moitie'|'reussi' (rédigé)
  fait_le TEXT NOT NULL
);

CREATE TABLE jobs_ia (             -- tout appel serveur asynchrone en cours, pour reprise
  id TEXT PRIMARY KEY, type TEXT NOT NULL,                        -- 'cours'|'exos_import'|'exos_generer'
  ref_id TEXT NOT NULL,            -- cours.id ou chapitre.id
  job_id_serveur TEXT NOT NULL, statut TEXT NOT NULL, cree_le TEXT NOT NULL
);
```

## Répétition espacée (SM-2 simplifié)
- Note 1 (à revoir) : `repetitions = 0`, `oublis += 1`, `intervalle = 0`, échéance = maintenant + 10 min.
- Note 3 / 5 : `repetitions += 1` ; intervalle = 1 j (1ʳᵉ), 3 j (2ᵉ), puis `intervalle × facilite`.
  `facilite += (note === 5 ? 0.15 : -0.05)`, bornée à [1.3 ; 3.0].
- « À réviser aujourd'hui » = `echeance <= fin de journée locale`.
- Logique isolée dans `mobile/src/revision/sm2.ts`, **testée unitairement**.

## Sauvegarde
Export : un fichier `.json` `{ version, exporte_le, tables: { … } }` avec toutes les tables
(sans les fichiers de cours d'origine), partagé via la feuille de partage système.
Restauration : remplace tout après confirmation. Les deux passent par un test aller-retour.
