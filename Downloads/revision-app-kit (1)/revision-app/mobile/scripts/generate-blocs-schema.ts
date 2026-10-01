/**
 * Génère shared/blocs.schema.json à partir du schéma zod (source de vérité :
 * mobile/src/contenu/schema.ts). Laravel valide la sortie de l'IA contre ce fichier.
 *
 * NB : docs/01 mentionne la bibliothèque `zod-to-json-schema`, mais celle-ci (en v3.25, la seule
 * disponible) ne sait convertir que des schémas construits avec `zod/v3` — son type `ZodSchema`
 * importé de `zod/v3` rejette un ZodObject v4 (incompatibilité avérée au typecheck, confirmée en
 * lisant ses .d.ts). Le reste du schéma des blocs utilise des API zod v4 (`z.uuid()`, `.loose()`
 * sur discriminatedUnion, etc.), donc on utilise ici le générateur JSON Schema natif de zod v4
 * (`z.toJSONSchema`), qui produit un résultat équivalent sans dépendance tierce incompatible.
 *
 * Usage : npm run schema:generate (depuis mobile/)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import { docSchema } from '../src/contenu/schema';

const CHEMIN_SORTIE = resolve(__dirname, '../../shared/blocs.schema.json');

function main(): void {
  const schemaJson = z.toJSONSchema(docSchema, { target: 'draft-7' });

  mkdirSync(dirname(CHEMIN_SORTIE), { recursive: true });
  writeFileSync(CHEMIN_SORTIE, `${JSON.stringify(schemaJson, null, 2)}\n`, 'utf-8');

  // eslint-disable-next-line no-console
  console.log(`Schéma JSON généré : ${CHEMIN_SORTIE}`);
}

main();
