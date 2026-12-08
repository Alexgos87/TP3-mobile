import { useCallback, useState } from "react";
import { Text, FlatList, RefreshControl, StyleSheet, TouchableOpacity } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { getCoffres } from "@/api/coffreApi";
import CoffreCard from "@/components/CoffreCard";
import { Coffre } from "@/types/coffre";

export default function Coffres() {
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [erreur, setErreur] = useState<string>("");

  const charger = async () => {
    setRefreshing(true);
    try {
      setCoffres(await getCoffres());
      setErreur("");
    } catch (e) {
      console.error(e);
      setErreur("Impossible de charger les coffres. Vérifie ta connexion.");
    } finally {
      setRefreshing(false);
    }
  };

  // useFocusEffect 
  // https://docs.expo.dev/router/reference/hooks/#usefocuseffect
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  return (
    // FlatList  https://reactnative.dev/docs/flatlist
    <FlatList
      style={styles.liste}
      data={coffres}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CoffreCard coffre={item} />}
      // RefreshControl  https://reactnative.dev/docs/refreshcontrol
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={
        <>
          {/* router.push  https://docs.expo.dev/versions/latest/sdk/router/#imperativerouter */}
          <TouchableOpacity style={styles.bouton} onPress={() => router.push("/coffre/nouveau")}>
            <Text style={styles.boutonTexte}>+ Ajouter un coffre</Text>
          </TouchableOpacity>
          {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}
        </>
      }
      // ca accepte pas le nul
      ListEmptyComponent={!refreshing ? <Text style={styles.vide}>Aucun coffre enregistré.</Text> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  liste: { flex: 1, backgroundColor: "#f2f2f2" },
  bouton: { backgroundColor: "#2f95dc", padding: 12, borderRadius: 6, alignItems: "center", margin: 16, marginBottom: 4 },
  boutonTexte: { color: "#fff", fontWeight: "bold" },
  erreur: { color: "red", textAlign: "center", margin: 16 },
  vide: { textAlign: "center", color: "#666", marginTop: 32 },
});