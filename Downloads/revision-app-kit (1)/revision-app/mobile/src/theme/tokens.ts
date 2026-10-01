/**
 * Tokens visuels — source unique de vérité pour les couleurs et les rayons.
 * Voir docs/04-design.md. Ne jamais coder une couleur ou un rayon en dur ailleurs
 * dans l'application : toujours passer par ce fichier.
 */

export const couleurs = {
  fond: '#FFF6FA',
  texte: '#3D2A47',
  texteSecondaire: '#6B5A73',

  violet: '#8E36C9',
  violetFonce: '#6E2299',
  violetPastille: '#EBD9F7',
  violetCadre: '#E4C8F7',

  rose: '#C2185B',
  roseAccent: '#D6338A',
  rosePastille: '#FCDCEB',
  roseCadre: '#F9C6DE',

  bleuCadre: '#CFE3F7',
  bleuTexte: '#2F6DB3',

  pecheCadre: '#FFD9C2',
  pecheTexte: '#A3461A',

  encadreEtapesClesBordure: '#B86BE6',

  papierFond: '#FFFFFF',
  papierLignes: '#EFE7F5',

  blanc: '#FFFFFF',

  // Alerte / info (bandeau sauvegarde des maquettes)
  avertissementFond: '#FFFBEA',
  avertissementBordure: '#FFE07A',
  avertissementTexte: '#5C4300',
} as const;

/** Couleurs de texte libre pour un bloc `texte` (docs/01). */
export const couleursTexte: Record<'violet' | 'rose' | 'noir' | 'bleu', string> = {
  violet: couleurs.violet,
  rose: couleurs.roseAccent,
  noir: couleurs.texte,
  bleu: couleurs.bleuTexte,
};

/** Couleurs de cadre (matières, cartes, encadrés — docs/01 type `Cadre`). */
export const couleursCadre: Record<'lilas' | 'rose' | 'bleu' | 'peche', { fond: string; bordure: string; texte: string }> = {
  lilas: { fond: couleurs.violetPastille, bordure: couleurs.violetCadre, texte: couleurs.violetFonce },
  rose: { fond: couleurs.rosePastille, bordure: couleurs.roseCadre, texte: couleurs.rose },
  bleu: { fond: couleurs.bleuCadre, bordure: couleurs.bleuCadre, texte: couleurs.bleuTexte },
  peche: { fond: couleurs.pecheCadre, bordure: couleurs.pecheCadre, texte: couleurs.pecheTexte },
};

export const rayons = {
  carte: 20,
  carteMin: 18,
  carteMax: 22,
  bouton: 18,
  boutonMin: 16,
  boutonMax: 20,
  pastille: 999,
} as const;

export const epaisseursCadre = {
  min: 7,
  max: 12,
} as const;

export const papierQuadrille = {
  pas: 18,
} as const;

/** Seuil de largeur (dp) téléphone / tablette — docs/04. */
export const seuilTablette = 600;

export const mesures = {
  margeTelephone: 16,
  margeTabletteMin: 40,
  margeTabletteMax: 44,
  largeurMaxContenuPaysage: 900,
  cibleTactileMin: 44,
} as const;
