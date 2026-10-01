import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useMiseEnPage } from '../layout/useMiseEnPage';
import { couleurs } from '../theme/tokens';
import { famillePolice, familleContenu, tailleContenu, tailleTitre, TAILLE_BASE_UI } from '../theme/polices';

export type VarianteTexte = 'titre' | 'contenu' | 'ui';
export type PoidsUi = 'semiBold' | 'bold' | 'extraBold';

export type AppTextProps = TextProps & {
  /** Rôle du texte — pilote la police utilisée. Jamais de `<Text>` direct en dehors de ce composant. */
  variant: VarianteTexte;
  /** Poids pour la variante `ui` (l'interface utilise toujours Nunito). Ignoré pour les autres variantes. */
  poidsUi?: PoidsUi;
  /** Remplace la taille calculée automatiquement (cas rares : aperçu, démo). */
  tailleForcee?: number;
};

const poidsUiVersFamille: Record<PoidsUi, string> = {
  semiBold: famillePolice.ui.semiBold,
  bold: famillePolice.ui.bold,
  extraBold: famillePolice.ui.extraBold,
};

/**
 * Seul composant texte de l'application : tout le contenu textuel passe par lui pour respecter
 * la police et la taille choisies dans les réglages (docs/04-design.md).
 */
export function AppText({ variant, poidsUi = 'bold', tailleForcee, style, ...reste }: AppTextProps): React.JSX.Element {
  const { police, taille, agrandirMenus } = useTheme();
  const { type: miseEnPage } = useMiseEnPage();

  const styleCalcule: TextStyle = (() => {
    switch (variant) {
      case 'titre':
        return {
          fontFamily: famillePolice.titre,
          fontSize: tailleForcee ?? tailleTitre(miseEnPage),
          color: couleurs.rose,
        };
      case 'contenu':
        return {
          fontFamily: familleContenu(police),
          fontSize: tailleForcee ?? tailleContenu(police, taille),
          color: couleurs.texte,
        };
      case 'ui':
      default:
        return {
          fontFamily: poidsUiVersFamille[poidsUi],
          fontSize: tailleForcee ?? TAILLE_BASE_UI * (agrandirMenus ? taille : 1),
          color: couleurs.texte,
        };
    }
  })();

  return <Text style={[styleCalcule, style]} {...reste} />;
}
