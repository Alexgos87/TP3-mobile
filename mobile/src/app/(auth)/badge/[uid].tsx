// un peu la meme chose que badge assigner uid ...
import { useEffect, useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { getCoffres } from "@/api/coffreApi";
import { getBadge, modifierBadge, supprimerBadge } from "@/api/badgeApi";
import CoffreCheckList from "@/components/CoffreCheckList";
import { Coffre } from "@/types/coffre";

export default function ModifierBadge() {
  // useLocalSearchParams  https://docs.expo.dev/router/reference/url-parameters/
  const { uid } = useLocalSearchParams<{ uid: string }>();

  const [nom, setNom] = useState<string>("");
  const [actif, setActif] = useState<boolean>(true);
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [coches, setCoches] = useState<Record<string, boolean>>({});
  const [erreur, setErreur] = useState<string>("");

  // useEffect  https://react.dev/reference/react/useEffect
  useEffect(() => {
    const charger = async () => {
      try {
        const listeCoffres = await getCoffres();
        const badge = await getBadge(uid);
        if (badge === null) {
          setErreur("Ce badge n'existe pas.");
          return;
        }

        const cochesActuelles: Record<string, boolean> = {};
        for (let i = 0; i < badge.coffres.length; i++) {
          cochesActuelles[badge.coffres[i]] = true;
        }

        setCoffres(listeCoffres);
        setNom(badge.nom);
        setActif(badge.actif);
        setCoches(cochesActuelles);
      } catch (e) {
        console.error(e);
        setErreur("Impossible de charger le badge. Vérifie ta connexion.");
      }
    };
    charger();
  }, [uid]);

  // meme code que dans assigner badge uid ( ou javais demander a claude)
  // ... copie  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Spread_syntax
  const toggleCoffre = (id: string) => {
    const copie = { ...coches };
    copie[id] = !copie[id];
    setCoches(copie);
  };

  const handleEnregistrer = () => {
    if (nom.trim() === "") {
      setErreur("Entre le nom de la personne");
      return;
    }

    // push  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Array/push
    const coffresCoches: string[] = [];
    for (let i = 0; i < coffres.length; i++) {
      if (coches[coffres[i].id]) {
        coffresCoches.push(coffres[i].id);
      }
    }
    if (coffresCoches.length === 0) {
      setErreur("Coche au moins un coffre auquel ce badge aura accès");
      return;
    }

    modifierBadge(uid, nom.trim(), coffresCoches, actif).then((result) => {
      if (result.success) {
        router.back();
      } else {
        setErreur(result.error);
      }
    });
  };

  // Alert.alert demander a claude  https://reactnative.dev/docs/alert
  const handleSupprimer = () => {
    Alert.alert("Supprimer le badge", "Voulez-vous vraiment supprimer le badge de " + nom + " ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => {
          supprimerBadge(uid).then((result) => {
            if (result.success) {
              router.back();
            } else {
              setErreur(result.error);
            }
          });
        },
      },
    ]);
  };

  return (
    // contentInsetAdjustmentBehavior : laisse la place à l'en-tête iOS (comme nouveau.tsx)
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.label}>UID du badge (non modifiable)</Text>
      <Text style={styles.uid}>{uid}</Text>

      <Text style={styles.label}>Nom de la personne</Text>
      <TextInput style={styles.input} value={nom} onChangeText={setNom} />

      <Text style={styles.label}>État</Text>
      <TouchableOpacity
        style={[styles.etat, actif ? styles.actif : styles.inactif]}
        onPress={() => setActif(!actif)}
      >
        <Text style={styles.etatTexte}>
          {actif ? "✅ Actif (toucher pour désactiver)" : "🚫 Inactif (toucher pour activer)"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.label}>Coffres autorisés</Text>
      <CoffreCheckList coffres={coffres} coches={coches} onToggle={toggleCoffre} />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleEnregistrer}>
        <Text style={styles.buttonText}>Enregistrer les modifications</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.supprimer} onPress={handleSupprimer}>
        <Text style={styles.buttonText}>🗑️ Supprimer le badge</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, backgroundColor: "#f2f2f2" },
  label: { fontWeight: "bold", marginBottom: 4, marginTop: 8 },
  uid: { fontSize: 18, color: "#666", fontWeight: "bold", marginBottom: 12 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  etat: { padding: 12, borderRadius: 6, marginBottom: 12, alignItems: "center" },
  actif: { backgroundColor: "#d4f7d4" },
  inactif: { backgroundColor: "#e0e0e0" },
  etatTexte: { fontWeight: "bold" },
  erreur: { color: "red", textAlign: "center", marginVertical: 12 },
  button: { backgroundColor: "#2f95dc", padding: 12, borderRadius: 6, alignItems: "center", marginTop: 8 },
  supprimer: { backgroundColor: "#c62828", padding: 12, borderRadius: 6, alignItems: "center", marginTop: 12 },
  buttonText: { color: "#fff", fontWeight: "bold" },
});