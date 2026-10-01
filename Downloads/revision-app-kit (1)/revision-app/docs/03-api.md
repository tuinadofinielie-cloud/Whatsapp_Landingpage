# 03 — API Laravel et génération IA

Le serveur ne **stocke rien de durable** : il extrait, génère, garde le résultat le temps que la
tablette le récupère, puis purge (fichiers supprimés après extraction, résultats purgés après
récupération ou au bout de 24 h via une commande planifiée).

## Authentification (sans compte)
- `POST /api/appareils` avec l'en-tête `X-Install-Key` (valeur dans `.env`, aussi dans la config de build mobile)
  → `201 { "token": "…" }` (token Sanctum lié à un « appareil »). Stocké dans `reglages.appareil_token`.
- Toutes les autres routes : `Authorization: Bearer <token>`.
- Rate limit : 10 générations / heure / appareil, 60 requêtes de statut / minute.

## Erreurs (format unique)
```json
{ "erreur": { "code": "texte_introuvable", "message": "Texte lisible pour l'utilisatrice" } }
```
Codes : `format_non_supporte`, `fichier_trop_gros` (> 20 Mo), `texte_introuvable` (PDF scanné),
`quota_atteint`, `ia_indisponible`, `sortie_invalide` (l'IA a renvoyé un format non conforme après 2 essais).

## Génération depuis un cours
| Méthode | Route | Corps / réponse |
|---|---|---|
| POST | `/api/generations` | multipart : `fichier`, `matiere`, `chapitre`, `options[]` (`resume`, `cartes`). Extraction synchrone puis jobs en file. → `202 { job_id, parties: [{ indice, titre }] }` |
| GET | `/api/generations/{job}` | → `{ statut, parties: [{ indice, titre, statut, erreur_code? }] }` |
| GET | `/api/generations/{job}/parties/{indice}` | → `{ resume: Doc, cartes: [{ recto: Doc, verso: Doc }] }` |
| POST | `/api/generations/{job}/parties/{indice}/relancer` | relance une partie en erreur → `202` |
| DELETE | `/api/generations/{job}` | la tablette confirme avoir tout récupéré → purge |

Extraction (PHP pur) : `smalot/pdfparser`, `phpoffice/phpword` (découpe par titres), `phpoffice/phppresentation`
(découpe par groupes de 4–5 diapos). Une partie = environ 3 000 mots maximum. Une partie par job, lancées via `Bus::batch()`.

## Exercices
| Méthode | Route | Corps / réponse |
|---|---|---|
| POST | `/api/exercices/import` | multipart : `fichier`, `contient_corriges` (bool), `corriger_par_ia` (bool) → `202 { job_id }` |
| POST | `/api/exercices/generer` | JSON : `{ matiere, chapitres: [{ nom, resume: Doc }], types[], niveau, nombre }` → `202 { job_id }` |
| GET | `/api/exercices/jobs/{job}` | → `{ statut, exercices?: [ExerciceIA] }` |
| POST | `/api/exercices/avis` | JSON : `{ enonce: Doc, corrige?: Doc, reponse: string }` → `200 { avis: Doc }` (synchrone) |

Le serveur ne garde pas les cours : pour `generer`, la tablette envoie les résumés des chapitres choisis comme contexte.

```ts
type ExerciceIA = {
  type: 'qcm' | 'cas_pratique' | 'question_cours' | 'commentaire_arret' | 'dissertation';
  niveau: 'facile' | 'moyen' | 'difficile';
  enonce: Doc; choix?: string[]; bonne_reponse?: number;
  corrige: Doc | null; corrige_par: 'prof' | 'ia' | 'aucun';
};
```

## Appels à l'IA
- Modèle par défaut : `claude-haiku-4-5` (configurable dans `.env`), `max_tokens` borné par type d'appel.
- **Sortie structurée par tool use** : chaque appel déclare un outil dont `input_schema` = le schéma attendu
  (construit depuis `shared/blocs.schema.json`) et force `tool_choice` sur cet outil. On lit `input` du bloc `tool_use`.
- Validation côté serveur contre le schéma ; en cas d'échec, 1 nouvel essai avec l'erreur de validation dans le prompt,
  puis `sortie_invalide`.
- Le serveur ajoute les `id` UUID des blocs avant de renvoyer.

### Consignes de prompt (droit)
- Langue : français. Public : étudiante en droit. Ne s'appuyer **que** sur le texte fourni ; ne pas inventer
  de numéros d'articles, de dates ou d'arrêts absents du cours.
- Flashcards à privilégier : définitions (`definition`), articles cités dans le cours (`article`),
  grands arrêts (`arret` : faits, solution, portée), distinctions entre notions voisines, conditions et effets.
  5 à 8 cartes maximum par partie, une idée par carte, recto court.
- Résumé : `titre`, puis `encadre` thématiques (« Définitions », « Règles », « Jurisprudence », « À retenir »).
- Exercices : cas pratique (faits → problème de droit → règle → application → solution), question de cours,
  commentaire d'arrêt, QCM (4 choix, 1 bonne réponse). Le niveau change la complexité des faits, pas la longueur.
- Corrigé rédigé par l'IA : toujours `corrige_par: "ia"` (affiché « à vérifier » dans l'appli).
