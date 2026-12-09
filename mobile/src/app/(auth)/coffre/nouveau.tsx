// JAI REPRIS MON LOGIN DE TP1 ET DEMANDER A CLAUDE DE ME REFAIRE UN DOC QUI RESSEMBLE
// alors ai pour cette page 
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { creerCoffre } from "@/api/coffreApi";

export default function NouveauCoffre() {
  const [id, setId] = useState<string>("");
  const [nom, setNom] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [tempMin, setTempMin] = useState<string>("");
  const [tempMax, setTempMax] = useState<string>("");
  const [erreur, setErreur] = useState<string>("");

  const handleAjouter = () => {
    const idPropre = id.trim();
    const nomPropre = nom.trim();

    if (idPropre === "") {
      setErreur("Entre l'identifiant du coffre (affiché par le coffre)");
      return;
    }
    // https://firebase.google.com/docs/firestore/quotas?hl=fr#collections_documents_and_fields
    if (idPropre.includes("/")) {
      setErreur("L'identifiant ne peut pas contenir de « / »");
      return;
    }
    if (nomPropre === "") {
      setErreur("Le nom est obligatoire");
      return;
    }
    // https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Regular_expressions
    if (!/^\d{4}$/.test(code)) {
      setErreur("Le code doit contenir exactement 4 chiffres");
      return;
    }

    // On accepte la virgule (15,5) en la remplaçant par un point
    const min = Number(tempMin.replace(",", "."));
    const max = Number(tempMax.replace(",", "."));
    if (tempMin.trim() === "" || isNaN(min)) {
      setErreur("La température minimale doit être un nombre");
      return;
    }
    if (tempMax.trim() === "" || isNaN(max)) {
      setErreur("La température maximale doit être un nombre");
      return;
    }
    if (min >= max) {
      setErreur("La température minimale doit être plus petite que la maximale");
      return;
    }

    creerCoffre(idPropre, nomPropre, code, min, max).then((result) => {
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