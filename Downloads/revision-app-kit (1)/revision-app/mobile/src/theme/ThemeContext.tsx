import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useFonts } from 'expo-font';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { Caveat_700Bold } from '@expo-google-fonts/caveat';
import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { lireTousLesReglages, ecrireReglage } from '../db/reglages';
import type { PoliceContenu, TailleTexte } from './polices';

export type ReglagesTheme = {
  /** true une fois les polices chargées (et les réglages lus si la base est prête). */
  pret: boolean;
  prenom: string;
  definirPrenom: (prenom: string) => void;
  police: PoliceContenu;
  definirPolice: (police: PoliceContenu) => void;
  taille: TailleTexte;
  definirTaille: (taille: TailleTexte) => void;
  /** « Agrandir aussi les menus et les boutons » — applique le facteur `taille` à l'interface. */
  agrandirMenus: boolean;
  definirAgrandirMenus: (valeur: boolean) => void;
};

const valeursParDefaut: ReglagesTheme = {
  pret: false,
  prenom: '',
  definirPrenom: () => {},
  police: 'caveat',
  definirPolice: () => {},
  taille: 1,
  definirTaille: () => {},
  agrandirMenus: false,
  definirAgrandirMenus: () => {},
};

const ThemeContext = createContext<ReglagesTheme>(valeursParDefaut);

export function useTheme(): ReglagesTheme {
  return useContext(ThemeContext);
}

function estPolice(valeur: string | undefined): valeur is PoliceContenu {
  return valeur === 'caveat' || valeur === 'nunito' || valeur === 'atkinson';
}

function estTaille(valeur: number): valeur is TailleTexte {
  return valeur === 0.9 || valeur === 1 || valeur === 1.25 || valeur === 1.5;
}

type Props = {
  children: ReactNode;
  /** La base locale a fini ses migrations : on peut lire/écrire les réglages persistés. */
  baseEstPrete: boolean;
};

export function ThemeProvider({ children, baseEstPrete }: Props): React.JSX.Element {
  const [policesChargees] = useFonts({
    DancingScript_700Bold,
    Caveat_700Bold,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    AtkinsonHyperlegible_700Bold,
  });

  const [prenom, setPrenomEtat] = useState('');
  const [police, setPoliceEtat] = useState<PoliceContenu>('caveat');
  const [taille, setTailleEtat] = useState<TailleTexte>(1);
  const [agrandirMenus, setAgrandirMenusEtat] = useState(false);
  const [reglagesCharges, setReglagesCharges] = useState(false);

  useEffect(() => {
    if (!baseEstPrete) {
      return;
    }
    let annule = false;
    lireTousLesReglages()
      .then((valeurs) => {
        if (annule) return;
        if (valeurs.prenom !== undefined) setPrenomEtat(valeurs.prenom);
        if (estPolice(valeurs.police)) setPoliceEtat(valeurs.police);
        const tailleNombre = Number(valeurs.taille);
        if (estTaille(tailleNombre)) setTailleEtat(tailleNombre);
        if (valeurs.taille_ui === '1') setAgrandirMenusEtat(true);
      })
      .catch(() => {
        // Première ouverture : la table peut être vide, on garde les valeurs par défaut.
      })
      .finally(() => {
        if (!annule) setReglagesCharges(true);
      });
    return () => {
      annule = true;
    };
  }, [baseEstPrete]);

  const definirPrenom = useCallback((valeur: string) => {
    setPrenomEtat(valeur);
    void ecrireReglage('prenom', valeur);
  }, []);

  const definirPolice = useCallback((valeur: PoliceContenu) => {
    setPoliceEtat(valeur);
    void ecrireReglage('police', valeur);
  }, []);

  const definirTaille = useCallback((valeur: TailleTexte) => {
    setTailleEtat(valeur);
    void ecrireReglage('taille', String(valeur));
  }, []);

  const definirAgrandirMenus = useCallback((valeur: boolean) => {
    setAgrandirMenusEtat(valeur);
    void ecrireReglage('taille_ui', valeur ? '1' : '0');
  }, []);

  const valeur = useMemo<ReglagesTheme>(
    () => ({
      pret: policesChargees && (baseEstPrete ? reglagesCharges : true),
      prenom,
      definirPrenom,
      police,
      definirPolice,
      taille,
      definirTaille,
      agrandirMenus,
      definirAgrandirMenus,
    }),
    [
      policesChargees,
      baseEstPrete,
      reglagesCharges,
      prenom,
      definirPrenom,
      police,
      definirPolice,
      taille,
      definirTaille,
      agrandirMenus,
      definirAgrandirMenus,
    ],
  );

  return <ThemeContext.Provider value={valeur}>{children}</ThemeContext.Provider>;
}
