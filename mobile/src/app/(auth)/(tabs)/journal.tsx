import { useCallback, useState } from "react";
import { Text, FlatList, RefreshControl, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import { getEvenements } from "@/api/evenementApi";
import { getCoffres } from "@/api/coffreApi";
import { getBadges } from "@/api/badgeApi";
import EvenementRow from "@/components/EvenementRow";
import FiltreChips from "@/components/FiltreChips"; 
import { INFOS_EVENEMENTS } from "@/constants/evenements"; 
import { Evenement } from "@/types/evenement";

export default function Journal() {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  // Record pour afficher nom et non les id https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type
  const [nomsCoffres, setNomsCoffres] = useState<Record<string, string>>({});
  const [nomsBadges, setNomsBadges] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [erreur, setErreur] = useState<string>("");
  const [filtreCoffre, setFiltreCoffre] = useState<string>("");
  const [filtreType, setFiltreType] = useState<string>("");

  // reutiliser les code d'index 
  const charger = async () => {
    setRefreshing(true);
    try {
      // Promise.all  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
      const [evts, coffres, badges] = await Promise.all([
        getEvenements(50, filtreCoffre, filtreType), 
        getCoffres(),
        getBadges(),
      ]);

      const coffresParId: Record<string, string> = {};
      coffres.forEach((c) => (coffresParId[c.id] = c.nom));
      const badgesParUid: Record<string, string> = {};
      badges.forEach((b) => (badgesParUid[b.uid] = b.nom));

      setEvenements(evts);
      setNomsCoffres(coffresParId);
      setNomsBadges(badgesParUid);
      setErreur("");
    } catch (e) {
      console.error(e);
      setErreur("Impossible de charger le journal. Vérifie ta connexion.");
    } finally {
      setRefreshing(false);
    }
  };

  // useFocusEffect  https://docs.expo.dev/router/reference/hooks/#usefocuseffect
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [filtreCoffre, filtreType]) 
  );

  // demander a claude pour tranformer les objet
  // Object.entries  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Object/entries
  const optionsCoffres = [
    { valeur: "", libelle: "Tous" },
    ...Object.entries(nomsCoffres).map(([id, nom]) => ({ valeur: id, libelle: nom })),
  ];
  const optionsTypes = [
    { valeur: "", libelle: "Tous" },
    ...Object.entries(INFOS_EVENEMENTS).map(([type, info]) => ({ valeur: type, libelle: info.icone + " " + info.libelle })),
  ];

  return (
    // FlatList  https://reactnative.dev/docs/flatlist
    <FlatList
      style={styles.liste}
      data={evenements}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EvenementRow
          evenement={item}
          nomCoffre={nomsCoffres[item.coffre] ?? item.coffre}
          nomPersonne={item.badge ? nomsBadges[item.badge] ?? item.badge : null}
        />
      )}
      // RefreshControl  https://reactnative.dev/docs/refreshcontrol
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
      // autocompleton 
      ListHeaderComponent={
        <>
          <FiltreChips titre="Coffre" options={optionsCoffres} selection={filtreCoffre} onChange={setFiltreCoffre} />
          <FiltreChips titre="Type" options={optionsTypes} selection={filtreType} onChange={setFiltreType} />
          {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}
        </>
      }
      // ca accepte pas le nul
      ListEmptyComponent={!refreshing ? <Text style={styles.vide}>Aucun événement.</Text> : undefined}
      contentContainerStyle={styles.contenu}
    />
  );
}

const styles = StyleSheet.create({
  liste: { flex: 1, backgroundColor: "#f2f2f2" },
  contenu: { paddingBottom: 16 },
  erreur: { color: "red", textAlign: "center", margin: 16 },
  vide: { textAlign: "center", color: "#666", marginTop: 32 },
});