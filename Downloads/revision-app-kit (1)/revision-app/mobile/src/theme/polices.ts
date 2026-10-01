/**
 * Résolution des polices et tailles — voir docs/04-design.md (Typo) et l'écran Réglages
 * (design/Parametres.dc.html). Les noms de familles correspondent aux exports générés par
 * @expo-google-fonts, chargés dans ThemeContext via useFonts().
 */

export type PoliceContenu = 'caveat' | 'nunito' | 'atkinson';
export type TailleTexte = 0.9 | 1 | 1.25 | 1.5;

export const taillesDisponibles: ReadonlyArray<{ valeur: TailleTexte; etiquette: string }> = [
  { valeur: 0.9, etiquette: 'Petit' },
  { valeur: 1, etiquette: 'Normal' },
  { valeur: 1.25, etiquette: 'Grand' },
  { valeur: 1.5, etiquette: 'Très grand' },
];

export const policesDisponibles: ReadonlyArray<{ valeur: PoliceContenu; etiquette: string; indice: string }> = [
  { valeur: 'caveat', etiquette: 'Manuscrite', indice: 'comme les fiches' },
  { valeur: 'nunito', etiquette: 'Arrondie', indice: 'douce et nette' },
  { valeur: 'atkinson', etiquette: 'Très lisible', indice: 'pensée pour la vue' },
];

/** Familles de police par rôle, telles que chargées par useFonts(). */
export const famillePolice = {
  titre: 'DancingScript_700Bold',
  ui: {
    semiBold: 'Nunito_600SemiBold',
    bold: 'Nunito_700Bold',
    extraBold: 'Nunito_800ExtraBold',
  },
  contenu: {
    caveat: 'Caveat_700Bold',
    nunito: 'Nunito_700Bold',
    atkinson: 'AtkinsonHyperlegible_700Bold',
  },
} as const;

/** Taille de base (dp, avant application du facteur `taille`) du texte de contenu, par police. */
const tailleBaseContenu: Record<PoliceContenu, number> = {
  caveat: 24,
  nunito: 18,
  atkinson: 18,
};

export function familleContenu(police: PoliceContenu): string {
  return famillePolice.contenu[police];
}

export function tailleContenu(police: PoliceContenu, taille: TailleTexte): number {
  return Math.round(tailleBaseContenu[police] * taille);
}

/** Taille de base de l'interface (boutons, libellés) en dp. */
export const TAILLE_BASE_UI = 16;

/** Taille des titres script (Dancing Script) selon la mise en page — docs/04. */
export function tailleTitre(miseEnPage: 'telephone' | 'tablette'): number {
  return miseEnPage === 'tablette' ? 60 : 42;
}
