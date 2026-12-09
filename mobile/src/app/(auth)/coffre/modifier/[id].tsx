// PAS MAL REPIRS NOUVEAU.TSX ET REMPLI LES CHAMPS PAR DEFAUT
import { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getCoffre, modifierCoffre } from "@/api/coffreApi";
import { validerCoffre } from "@/utils/validerCoffre";

export default function ModifierCoffre() {
  // useLocalSearchParams  https://docs.expo.dev/router/reference/url-parameters/
  const { id } = useLocalSearchParams<{ id: string }>();

  const [nom, setNom] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [tempMin, setTempMin] = useState<string>("");
  const [tempMax, setTempMax] = useState<string>("");
  const [erreur, setErreur] = useState<string>("");

  // Pré-remplir le formulaire avec les valeurs actuelles du coffre
  // useEffect  https://react.dev/reference/react/useEffect
  useEffect(() => {
    getCoffre(id)
      .then((c) => {
        if (c === null) {
          setErreur("Ce coffre n'existe pas.");
          return;
        }
        setNom(c.nom);
        setCode(c.code);
        setTempMin(String(c.tempMin));
        setTempMax(String(c.tempMax));
      })
      .catch((e) => {
        console.error(e);
        setErreur("Impossible de charger le coffre. Vérifie ta connexion.");
      });
  }, [id]);

  const handleEnregistrer = () => {
    const validation = validerCoffre(nom, code, tempMin, tempMax);
    if (validation.erreur !== "") {
      setErreur(validation.erreur);
      return;
    }

    modifierCoffre(id, nom.trim(), code, validation.min, validation.max).then((result) => {
      if (result.success) {
        router.back();
      } else {
        setErreur(result.error);
      }
    });
  };

  return (
    // contentInsetAdjustmentBehavior laisse la place à l'en-tête iOS (apple...)
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.label}>Identifiant (non modifiable)</Text>
      <Text style={styles.id}>{id}</Text>

      <Text style={styles.label}>Nom</Text>
      <TextInput style={styles.input} value={nom} onChangeText={setNom} />

      <Text style={styles.label}>Code (4 chiffres)</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        maxLength={4}
        value={code}
        onChangeText={setCode}
      />

      <Text style={styles.label}>Température minimale (°C)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numbers-and-punctuation"
        value={tempMin}
        onChangeText={setTempMin}
      />

      <Text style={styles.label}>Température maximale (°C)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numbers-and-punctuation"
        value={tempMax}
        onChangeText={setTempMax}
      />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleEnregistrer}>
        <Text style={styles.buttonText}>Enregistrer les modifications</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: "#f2f2f2" },
  label: { fontWeight: "bold", marginBottom: 4 },
  id: { color: "#666", marginBottom: 12 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  erreur: { color: "red", textAlign: "center", marginBottom: 12 },
  button: { backgroundColor: "#2f95dc", padding: 12, borderRadius: 6, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold" },
});