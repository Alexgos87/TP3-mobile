import { useCallback, useState } from "react";
import { Text, FlatList, RefreshControl, StyleSheet, TouchableOpacity } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { getCoffres } from "@/api/coffreApi";
import { estOuvert } from "@/api/evenementApi";
import { getDernieresMesures } from "@/api/mesureApi";
import CoffreCard from "@/components/CoffreCard";
import { Coffre } from "@/types/coffre";
import { Mesure } from "@/types/mesure";

interface CoffreAvecEtat {
  coffre: Coffre;
  ouvert: boolean;
  derniereMesure: Mesure | null;
}

export default function Coffres() {
  const [items, setItems] = useState<CoffreAvecEtat[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [erreur, setErreur] = useState<string>("");

  const charger = async () => {
    setRefreshing(true);
    try {
      const coffres = await getCoffres();
      // Promise.all  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
      const resultats = await Promise.all(
        coffres.map(async (coffre) => {
          const [ouvert, mesures] = await Promise.all([
            estOuvert(coffre.id),
            getDernieresMesures(coffre.id, 1),
          ]);
          return { coffre, ouvert, derniereMesure: mesures.length > 0 ? mesures[0] : null };
        })
      );
      setItems(resultats);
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
      data={items}
      keyExtractor={(item) => item.coffre.id}
      // toucher une carte ouvre la page de détails du coffre
      // router.push avec un paramètre  https://docs.expo.dev/router/navigating-pages/#hrefs-with-dynamic-segments
      renderItem={({ item }) => (
        <CoffreCard
          coffre={item.coffre}
          ouvert={item.ouvert}
          derniereMesure={item.derniereMesure}
          onPress={() => router.push({ pathname: "/coffre/[id]", params: { id: item.coffre.id } })}
        />
      )}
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