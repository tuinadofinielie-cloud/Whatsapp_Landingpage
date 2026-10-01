import React from 'react';
import { View, ScrollView, TextInput, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { AppText } from '../src/composants/AppText';
import { PapierQuadrille } from '../src/composants/PapierQuadrille';
import { useMiseEnPage } from '../src/layout/useMiseEnPage';
import { useTheme } from '../src/theme/ThemeContext';
import { taillesDisponibles, policesDisponibles, type PoliceContenu, type TailleTexte } from '../src/theme/polices';
import { couleurs, couleursCadre, rayons, mesures, epaisseursCadre } from '../src/theme/tokens';

/**
 * Écran de démo (Phase 0) : montre les tokens de docs/04-design.md, passe de 1 à 2 colonnes entre
 * téléphone et tablette, et permet de changer police/taille (change tout le texte affiché).
 */
export default function EcranDemo(): React.JSX.Element {
  const { type: miseEnPage, largeur, paysage } = useMiseEnPage();
  const { prenom, definirPrenom, police, definirPolice, taille, definirTaille, agrandirMenus, definirAgrandirMenus, pret } =
    useTheme();

  const colonnes = miseEnPage === 'tablette' ? 2 : 1;
  const marge = miseEnPage === 'tablette' ? mesures.margeTabletteMax : mesures.margeTelephone;

  if (!pret) {
    return (
      <View style={styles.centre}>
        <AppText variant="ui">Chargement des polices…</AppText>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.ecran}
      contentContainerStyle={[styles.contenu, { padding: marge, maxWidth: paysage && miseEnPage === 'tablette' ? 900 : undefined }]}
    >
      <View style={styles.entete}>
        <AppText variant="titre">Aperçu du thème</AppText>
        <AppText variant="ui" style={{ color: couleurs.texteSecondaire }}>
          {miseEnPage === 'tablette' ? 'Mise en page tablette' : 'Mise en page téléphone'} · {Math.round(largeur)} dp ·{' '}
          {colonnes} colonne{colonnes > 1 ? 's' : ''}
        </AppText>
      </View>

      <Section titre="Ton prénom">
        <TextInput
          value={prenom}
          onChangeText={definirPrenom}
          placeholder="Coucou toi !"
          placeholderTextColor={couleurs.texteSecondaire}
          style={styles.champPrenom}
          accessibilityLabel="Ton prénom"
        />
      </Section>

      <Section titre="Taille du texte">
        <View style={[styles.grille, { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }]}>
          {taillesDisponibles.map((option) => (
            <OptionChoix
              key={option.valeur}
              selectionne={taille === option.valeur}
              largeurPct={48}
              onPress={() => definirTaille(option.valeur as TailleTexte)}
            >
              <AppText variant="contenu" tailleForcee={22} style={{ fontWeight: '700' }}>
                A
              </AppText>
              <AppText variant="ui" style={{ fontSize: 12 }}>
                {option.etiquette}
              </AppText>
            </OptionChoix>
          ))}
        </View>
      </Section>

      <Section titre="Police du contenu">
        <View style={[styles.grille, { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }]}>
          {policesDisponibles.map((option) => (
            <OptionChoix
              key={option.valeur}
              selectionne={police === option.valeur}
              largeurPct={31}
              onPress={() => definirPolice(option.valeur as PoliceContenu)}
            >
              <AppText variant="ui" style={{ fontSize: 13 }}>
                {option.etiquette}
              </AppText>
              <AppText variant="ui" style={{ fontSize: 11, color: couleurs.texteSecondaire }}>
                {option.indice}
              </AppText>
            </OptionChoix>
          ))}
        </View>
        <Pressable
          onPress={() => definirAgrandirMenus(!agrandirMenus)}
          style={styles.ligneCase}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agrandirMenus }}
        >
          <View style={[styles.case, agrandirMenus && styles.caseCochee]} />
          <AppText variant="ui" style={{ flexShrink: 1 }}>
            Agrandir aussi les menus et les boutons
          </AppText>
        </Pressable>
      </Section>

      <Section titre="Aperçu">
        <PapierQuadrille style={styles.apercu}>
          <AppText variant="contenu" style={{ fontWeight: '700' }}>
            Qu'est-ce qu'une Constitution rigide ?
          </AppText>
          <AppText variant="contenu" style={{ color: couleurs.violetFonce }}>
            Une Constitution qu'on ne peut modifier que par une procédure spéciale, plus lourde que
            celle des lois ordinaires.
          </AppText>
        </PapierQuadrille>
      </Section>

      <Section titre="Palette">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {PALETTE.map((item) => (
            <View key={item.nom} style={[styles.puceLigne, { flexBasis: colonnes === 2 ? '48%' : '100%' }]}>
              <View style={[styles.puceCouleur, { backgroundColor: item.couleur }]} />
              <View style={{ flexShrink: 1 }}>
                <AppText variant="ui" style={{ fontSize: 13 }}>
                  {item.nom}
                </AppText>
                <AppText variant="ui" style={{ fontSize: 11, color: couleurs.texteSecondaire }}>
                  {item.couleur}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </Section>

      <Section titre="Cadres">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {(Object.keys(couleursCadre) as Array<keyof typeof couleursCadre>).map((cle) => (
            <View
              key={cle}
              style={[
                styles.cadreApercu,
                {
                  flexBasis: colonnes === 2 ? '48%' : '100%',
                  backgroundColor: couleursCadre[cle].fond,
                  borderColor: couleursCadre[cle].bordure,
                },
              ]}
            >
              <AppText variant="ui" style={{ color: couleursCadre[cle].texte }}>
                {cle}
              </AppText>
            </View>
          ))}
        </View>
      </Section>
    </ScrollView>
  );
}

const PALETTE: ReadonlyArray<{ nom: string; couleur: string }> = [
  { nom: 'Fond', couleur: couleurs.fond },
  { nom: 'Texte', couleur: couleurs.texte },
  { nom: 'Texte secondaire', couleur: couleurs.texteSecondaire },
  { nom: 'Violet', couleur: couleurs.violet },
  { nom: 'Violet foncé', couleur: couleurs.violetFonce },
  { nom: 'Rose', couleur: couleurs.rose },
  { nom: 'Rose accent', couleur: couleurs.roseAccent },
  { nom: 'Bleu ciel', couleur: couleurs.bleuCadre },
  { nom: 'Pêche', couleur: couleurs.pecheCadre },
];

function Section({ titre, children }: { titre: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <View style={styles.section}>
      <AppText variant="ui" poidsUi="extraBold" style={{ color: couleurs.texteSecondaire, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 }}>
        {titre}
      </AppText>
      {children}
    </View>
  );
}

function OptionChoix({
  selectionne,
  onPress,
  children,
  largeurPct,
}: {
  selectionne: boolean;
  onPress: () => void;
  children: React.ReactNode;
  largeurPct: number;
}): React.JSX.Element {
  const style: ViewStyle = {
    flexBasis: `${largeurPct}%`,
    borderRadius: rayons.bouton,
    borderWidth: 3,
    borderColor: selectionne ? couleurs.violet : couleurs.violetPastille,
    backgroundColor: couleurs.blanc,
    minHeight: mesures.cibleTactileMin + 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 2,
  };
  return (
    <Pressable style={style} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: selectionne }}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fond,
  },
  contenu: {
    gap: 22,
    alignSelf: 'center',
    width: '100%',
  },
  entete: {
    gap: 4,
  },
  section: {
    gap: 10,
  },
  grille: {
    width: '100%',
  },
  champPrenom: {
    minHeight: mesures.cibleTactileMin + 12,
    borderRadius: rayons.bouton,
    borderWidth: 2,
    borderColor: couleurs.violetPastille,
    backgroundColor: couleurs.blanc,
    paddingHorizontal: 18,
    fontSize: 20,
    color: couleurs.texte,
  },
  ligneCase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: mesures.cibleTactileMin,
  },
  case: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: couleurs.violet,
  },
  caseCochee: {
    backgroundColor: couleurs.violet,
  },
  apercu: {
    borderRadius: rayons.carte,
    borderWidth: epaisseursCadre.min,
    borderColor: couleurs.violetCadre,
    padding: 18,
    gap: 6,
    overflow: 'hidden',
  },
  puceLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  puceCouleur: {
    width: 36,
    height: 36,
    borderRadius: rayons.boutonMin,
    borderWidth: 1,
    borderColor: couleurs.violetPastille,
  },
  cadreApercu: {
    minHeight: mesures.cibleTactileMin,
    borderRadius: rayons.carte,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
});
