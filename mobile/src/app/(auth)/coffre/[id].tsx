import { useCallback, useState } from "react";
import { View, Text, FlatList, RefreshControl, StyleSheet, TouchableOpacity } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { getCoffre } from "@/api/coffreApi";
import { getDernieresMesures } from "@/api/mesureApi";
import { Coffre } from "@/types/coffre";
import { Mesure } from "@/types/mesure";
import { formatDate } from "@/utils/formatDate";

export default function DetailsCoffre() {
  // useLocalSearchParams  https://docs.expo.dev/router/reference/url-parameters/
  const { id } = useLocalSearchParams<{ id: string }>();

  const [coffre, setCoffre] = useState<Coffre | null>(null);
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [erreur, setErreur] = useState<string>("");

  // aider de claude pour le const
  const charger = async () => {
    setRefreshing(true);
    try {
      const c = await getCoffre(id);
      const m = await getDernieresMesures(id, 20);
      if (c === null) {
        setErreur("Ce coffre n'existe pas.");
      } else {
        setCoffre(c);
        setMesures(m);
        setErreur("");
      }
    } catch (e) {
      console.error(e);
      setErreur("Impossible de charger le coffre. Vérifie ta connexion.");
    } finally {
      setRefreshing(false);
    }
  };

  // meme chose que le coffe pas mal
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [id])
  );

  const horsLimites = (temperature: number) =>
    coffre !== null && (temperature < coffre.tempMin || temperature > coffre.tempMax);

  return (
    <FlatList
      style={styles.liste}
      // contentInsetAdjustmentBehavior  laisse la place à l'en-tête transparent d'iOS
      // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
      contentInsetAdjustmentBehavior="automatic"
      data={mesures}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}
          {coffre !== null && (
            <>
              <Text style={styles.nom}>{coffre.nom}</Text>
              <Text style={styles.info}>ID : {coffre.id}</Text>
              <Text style={styles.info}>
                Limites : {coffre.tempMin} °C à {coffre.tempMax} °C
              </Text>

              {/* router.push   https://docs.expo.dev/router/navigating-pages/#hrefs-with-dynamic-segments */}
              <TouchableOpacity
                style={styles.bouton}
                onPress={() => router.push({ pathname: "/coffre/modifier/[id]", params: { id: coffre.id } })}
              >
                <Text style={styles.boutonTexte}>✏️ Modifier le nom, le code ou les limites</Text>
              </TouchableOpacity>

              <Text style={styles.titre}>20 dernières mesures</Text>
            </>
          )}
        </View>
      }
      renderItem={({ item }) => (
        <View style={[styles.ligne, horsLimites(item.temperature) && styles.ligneAlerte]}>
          <Text style={styles.date}>{formatDate(item.horodatage)}</Text>
          <Text style={[styles.valeur, horsLimites(item.temperature) && styles.alerte]}>
            {item.temperature} °C {horsLimites(item.temperature) ? "⚠️" : ""}
          </Text>
        </View>
      )}
      // ca accepte pas le nul
      ListEmptyComponent={
        !refreshing && coffre !== null ? <Text style={styles.vide}>Aucune mesure pour ce coffre.</Text> : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { flex: 1, backgroundColor: "#f2f2f2" },
  entete: { padding: 16 },
  nom: { fontSize: 22, fontWeight: "bold" },
  info: { color: "#666", marginTop: 4 },
  bouton: { backgroundColor: "#2f95dc", padding: 10, borderRadius: 6, alignItems: "center", marginTop: 12 },
  boutonTexte: { color: "#fff", fontWeight: "bold" },
  titre: { fontSize: 16, fontWeight: "bold", marginTop: 16 },
  ligne: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  ligneAlerte: { backgroundColor: "#ffe5e5" },
  date: { color: "#333" },
  valeur: { fontWeight: "bold" },
  alerte: { color: "red" },
  erreur: { color: "red", textAlign: "center", marginBottom: 12 },
  vide: { textAlign: "center", color: "#666", marginTop: 16 },
});