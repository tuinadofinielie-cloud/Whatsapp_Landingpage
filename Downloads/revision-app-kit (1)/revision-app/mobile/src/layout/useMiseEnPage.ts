import { useWindowDimensions } from 'react-native';
import { seuilTablette } from '../theme/tokens';

export type MiseEnPage = 'telephone' | 'tablette';

export type InfosMiseEnPage = {
  type: MiseEnPage;
  largeur: number;
  hauteur: number;
  paysage: boolean;
};

/**
 * Renvoie 'telephone' ou 'tablette' selon la largeur de la fenêtre (seuil 600dp, docs/04).
 * Toujours utiliser ce hook pour adapter la mise en page : jamais de largeur fixe en px.
 */
export function useMiseEnPage(): InfosMiseEnPage {
  const { width, height } = useWindowDimensions();
  return {
    type: width >= seuilTablette ? 'tablette' : 'telephone',
    largeur: width,
    hauteur: height,
    paysage: width > height,
  };
}
