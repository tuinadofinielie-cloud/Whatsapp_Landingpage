import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

export const NOM_BASE = 'revision.db';

const baseExpo = openDatabaseSync(NOM_BASE, { enableChangeListener: false });

/** Active les clés étrangères (ON DELETE CASCADE…) — SQLite les désactive par défaut. */
baseExpo.execSync('PRAGMA foreign_keys = ON;');

export const db = drizzle(baseExpo, { schema });

export type BaseLocale = typeof db;
