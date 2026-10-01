import React, { useCallback, useState, type ReactNode } from 'react';
import { View, StyleSheet, type ViewProps, type LayoutChangeEvent } from 'react-native';
import Svg, { Pattern, Path, Rect } from 'react-native-svg';
import { couleurs, papierQuadrille } from '../theme/tokens';

type Props = ViewProps & { children?: ReactNode };

/**
 * Fond quadrillé (papier à carreaux) — lignes `couleurs.papierLignes` tous les `papierQuadrille.pas` px.
 * Utilisé en fond des notes, encadrés « Aperçu », etc. (docs/04-design.md).
 */
export function PapierQuadrille({ style, children, ...reste }: Props): React.JSX.Element {
  const [taille, setTaille] = useState<{ largeur: number; hauteur: number }>({ largeur: 0, hauteur: 0 });

  const surChangementMiseEnPage = useCallback((evenement: LayoutChangeEvent) => {
    const { width, height } = evenement.nativeEvent.layout;
    setTaille({ largeur: width, hauteur: height });
  }, []);

  const pas = papierQuadrille.pas;

  return (
    <View style={[styles.conteneur, style]} onLayout={surChangementMiseEnPage} {...reste}>
      {taille.largeur > 0 && taille.hauteur > 0 ? (
        <Svg
          width={taille.largeur}
          height={taille.hauteur}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Pattern id="quadrillage" width={pas} height={pas} patternUnits="userSpaceOnUse">
            <Path d={`M ${pas} 0 L 0 0 0 ${pas}`} fill="none" stroke={couleurs.papierLignes} strokeWidth={1} />
          </Pattern>
          <Rect x={0} y={0} width={taille.largeur} height={taille.hauteur} fill="url(#quadrillage)" />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    flex: 1,
    backgroundColor: couleurs.papierFond,
    overflow: 'hidden',
  },
});
