import { eq } from 'drizzle-orm';
import { db } from './client';
import { reglages } from './schema';

/** Clés de la table `reglages` — docs/02-schema-sqlite.md. */
export type CleReglage = 'prenom' | 'police' | 'taille' | 'taille_ui' | 'derniere_sauvegarde' | 'appareil_token';

export async function lireReglage(cle: CleReglage): Promise<string | undefined> {
  const lignes = await db.select().from(reglages).where(eq(reglages.cle, cle));
  return lignes[0]?.valeur;
}

export async function lireTousLesReglages(): Promise<Record<string, string>> {
  const lignes = await db.select().from(reglages);
  const resultat: Record<string, string> = {};
  for (const ligne of lignes) {
    resultat[ligne.cle] = ligne.valeur;
  }
  return resultat;
}

export async function ecrireReglage(cle: CleReglage, valeur: string): Promise<void> {
  await db
    .insert(reglages)
    .values({ cle, valeur })
    .onConflictDoUpdate({ target: reglages.cle, set: { valeur } });
}
