// Même chose que coffreet nouveau
import { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getCoffres } from "@/api/coffreApi";
import { creerBadge } from "@/api/badgeApi";
import CoffreCheckList from "@/components/CoffreCheckList";
import { Coffre } from "@/types/coffre";

export default function AssignerBadge() {
  // useLocalSearchParams  https://docs.expo.dev/router/reference/url-parameters/
  const { uid } = useLocalSearchParams<{ uid: string }>();

  const [nom, setNom] = useState<string>("");
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  // id du coffre → coché ou non (Record, comme dans le Journal)
  const [coches, setCoches] = useState<Record<string, boolean>>({});
  const [erreur, setErreur] = useState<string>("");

  // useEffect  https://react.dev/reference/react/useEffect
  useEffect(() => {
    getCoffres()
      .then((liste) => setCoffres(liste))
      .catch((e) => {
        console.error(e);
        setErreur("Impossible de charger les coffres. Vérifie ta connexion.");
      });
  }, []);


  // demander a claude comment faire pour le toggle et il ma donner copie
  // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Spread_syntax
  const toggleCoffre = (id: string) => {
    const copie = { ...coches };
    copie[id] = !copie[id];
    setCoches(copie);
  };

  const handleAssigner = () => {
    if (nom.trim() === "") {
      setErreur("Entre le nom de la personne");
      return;
    }

    // Liste des ids des coffres cochés
    // push  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Array/push
    const coffresCoches: string[] = [];
    for (let i = 0; i < coffres.length; i++) {
      if (coches[coffres[i].id]) {
        coffresCoches.push(coffres[i].id);
      }
    }

    // Au moins un coffre (énoncé 5.3, démo étape 7)
    if (coffresCoches.length === 0) {
      setErreur("Coche au moins un coffre auquel ce badge aura accès");
      return;
    }

    creerBadge(uid, nom.trim(), coffresCoches).then((result) => {
      if (result.success) {
        // Retour à l'onglet Badges, qui se recharge grâce à useFocusEffect
        router.back();
      } else {
        setErreur(result.error);
      }
    });
  };

  return (
    // contentInsetAdjustmentBehavior pour IOS 
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.label}>UID du badge</Text>
      <Text style={styles.uid}>{uid}</Text>

      <Text style={styles.label}>Nom de la personne</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex. Alex Tremblay"
        placeholderTextColor="#666"
        value={nom}
        onChangeText={setNom}
      />

      <Text style={styles.label}>Coffres autorisés</Text>
      {coffres.length === 0 && <Text style={styles.vide}>Aucun coffre enregistré.</Text>}
      <CoffreCheckList coffres={coffres} coches={coches} onToggle={toggleCoffre} />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleAssigner}>
        <Text style={styles.buttonText}>Assigner le badge</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: "#f2f2f2" },
  label: { fontWeight: "bold", marginBottom: 4, marginTop: 8 },
  uid: { fontSize: 18, color: "#b26a00", fontWeight: "bold", marginBottom: 12 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  vide: { color: "#666", marginBottom: 8 },
  erreur: { color: "red", textAlign: "center", marginVertical: 12 },
  button: { backgroundColor: "#2f95dc", padding: 12, borderRadius: 6, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
});