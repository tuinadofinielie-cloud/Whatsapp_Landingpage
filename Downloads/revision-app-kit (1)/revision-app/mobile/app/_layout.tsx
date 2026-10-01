import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { db } from '../src/db/client';
import migrations from '../src/db/migrations/migrations';
import { ThemeProvider } from '../src/theme/ThemeContext';
import { AppText } from '../src/composants/AppText';
import { couleurs } from '../src/theme/tokens';

/**
 * Racine de l'appli : applique les migrations SQLite (docs/02), puis monte le ThemeProvider
 * (police / taille / prénom — docs/04) avant d'afficher les écrans. Le ThemeProvider est monté
 * dès le départ (avec des valeurs par défaut) pour que les états de chargement/erreur ci-dessous
 * puissent eux-mêmes utiliser <AppText>.
 */
export default function RacineApplication(): React.JSX.Element {
  const { success: baseEstPrete, error: erreurBase } = useMigrations(db, migrations);

  return (
    <ThemeProvider baseEstPrete={baseEstPrete}>
      <StatusBar style="dark" />
      {erreurBase ? (
        <EtatErreurBase message={erreurBase.message} />
      ) : !baseEstPrete ? (
        <EtatChargementBase />
      ) : (
        <Stack screenOptions={{ headerShown: false }} />
      )}
    </ThemeProvider>
  );
}

function EtatChargementBase(): React.JSX.Element {
  return (
    <View style={styles.centre}>
      <AppText variant="ui">Préparation de ta base locale…</AppText>
    </View>
  );
}

function EtatErreurBase({ message }: { message: string }): React.JSX.Element {
  return (
    <View style={styles.centre}>
      <AppText variant="ui" poidsUi="extraBold" style={{ color: couleurs.rose, textAlign: 'center' }}>
        Impossible de préparer la base locale.
      </AppText>
      <AppText variant="ui" style={{ color: couleurs.texteSecondaire, textAlign: 'center' }}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fond,
    padding: 24,
    gap: 8,
  },
});
