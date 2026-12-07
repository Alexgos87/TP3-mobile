import { useCallback, useState } from "react";
import { Text, FlatList, RefreshControl, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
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

  // useFocusEffect  recharge chaque fois qu'on revient sur l'onglet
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
      // ca accpetais pas le nul
      ListHeaderComponent={erreur !== "" ? <Text style={styles.erreur}>{erreur}</Text> : undefined}
      ListEmptyComponent={!refreshing ? <Text style={styles.vide}>Aucun coffre enregistré.</Text> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  liste: { flex: 1, backgroundColor: "#f2f2f2" },
  erreur: { color: "red", textAlign: "center", margin: 16 },
  vide: { textAlign: "center", color: "#666", marginTop: 32 },
});