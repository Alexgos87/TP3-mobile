// JAI REPRIS MON LOGIN DE TP1 ET DEMANDER A CLAUDE DE ME REFAIRE UN DOC QUI RESSEMBLE
// alors ai pour cette page 
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { creerCoffre } from "@/api/coffreApi";
import { validerCoffre } from "@/utils/validerCoffre"; 
export default function NouveauCoffre() {
  const [id, setId] = useState<string>("");
  const [nom, setNom] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [tempMin, setTempMin] = useState<string>("");
  const [tempMax, setTempMax] = useState<string>("");
  const [erreur, setErreur] = useState<string>("");

  const handleAjouter = () => {
    const idPropre = id.trim();

    // L'id est vérifié seulement ici (il ne se modifie pas)
    if (idPropre === "") {
      setErreur("Entre l'identifiant du coffre (affiché par le coffre)");
      return;
    }
    // https://firebase.google.com/docs/firestore/quotas?hl=fr#collections_documents_and_fields
    if (idPropre.includes("/")) {
      setErreur("L'identifiant ne peut pas contenir de « / »");
      return;
    }

    const validation = validerCoffre(nom, code, tempMin, tempMax);
    if (validation.erreur !== "") {
      setErreur(validation.erreur);
      return;
    }

    creerCoffre(idPropre, nom.trim(), code, validation.min, validation.max).then((result) => {
      if (result.success) {
        // Retour à la liste, qui se recharge grâce à useFocusEffect
        router.back();
      } else {
        setErreur(result.error);
      }
    });
  };

  return (
    // pour IOS car mon cell prend de la place en haut
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <TextInput
        style={styles.input}
        placeholder="Identifiant du coffre (ex. affiché sur le coffre)"
        placeholderTextColor="#666"
        autoCapitalize="none"
        value={id}
        onChangeText={setId}
      />

      <TextInput
        style={styles.input}
        placeholder="Nom (ex. Coffre du salon)"
        placeholderTextColor="#666"
        value={nom}
        onChangeText={setNom}
      />

      <TextInput
        style={styles.input}
        placeholder="Code (4 chiffres)"
        placeholderTextColor="#666"
        keyboardType="number-pad"
        maxLength={4}
        value={code}
        onChangeText={setCode}
      />

      <TextInput
        style={styles.input}
        placeholder="Température minimale (°C)"
        placeholderTextColor="#666"
        keyboardType="numbers-and-punctuation"
        value={tempMin}
        onChangeText={setTempMin}
      />

      <TextInput
        style={styles.input}
        placeholder="Température maximale (°C)"
        placeholderTextColor="#666"
        keyboardType="numbers-and-punctuation"
        value={tempMax}
        onChangeText={setTempMax}
      />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleAjouter}>
        <Text style={styles.buttonText}>Enregistrer le coffre</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: "#f2f2f2" },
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