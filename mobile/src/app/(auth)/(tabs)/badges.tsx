import { useCallback, useState } from "react";
import { View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity } from "react-native";
import { router, useFocusEffect } from "expo-router"; 
import { getBadges } from "@/api/badgeApi";
import { getBadgesInconnus } from "@/api/evenementApi";
import { getNomsCoffres } from "@/api/coffreApi";
import BadgeCard from "@/components/BadgeCard";
import { Badge, BadgeInconnu } from "@/types/badge";
import { formatDate } from "@/utils/formatDate";

export default function Badges() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [inconnus, setInconnus] = useState<BadgeInconnu[]>([]);
  // record pour affciher nom et pas l'id TP1  https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type
  const [nomsCoffres, setNomsCoffres] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [erreur, setErreur] = useState<string>("");

  const charger = async () => {
    setRefreshing(true);
    try {
      const listeBadges = await getBadges();
      const listeInconnus = await getBadgesInconnus();
      const coffresParId = await getNomsCoffres();

      //  push   https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Array/push
      const enregistres: Record<string, boolean> = {};
      for (let i = 0; i < listeBadges.length; i++) {
        enregistres[listeBadges[i].uid] = true;
      }
      const vraisInconnus: BadgeInconnu[] = [];
      for (let i = 0; i < listeInconnus.length; i++) {
        if (!enregistres[listeInconnus[i].uid]) {
          vraisInconnus.push(listeInconnus[i]);
        }
      }

      setBadges(listeBadges);
      setInconnus(vraisInconnus);
      setNomsCoffres(coffresParId);
      setErreur("");
    } catch (e) {
      console.error(e);
      setErreur("Impossible de charger les badges. Vérifie ta connexion.");
    } finally {
      setRefreshing(false);
    }
  };

  // useFocusEffect  https://docs.expo.dev/router/reference/hooks/#usefocuseffect
  useFocusEffect(
    useCallback(() => {
      charger();
    }, [])
  );

  return (
    //  ScrollView  https://reactnative.dev/docs/scrollview
    // RefreshControl  https://reactnative.dev/docs/refreshcontrol
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.contenu}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={charger} />}
    >
      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Text style={styles.titre}>❓ Badges inconnus ({inconnus.length})</Text>
      {inconnus.length === 0 && <Text style={styles.vide}>Aucun badge inconnu.</Text>}
      {inconnus.map((i) => (
        <View key={i.uid} style={styles.inconnu}>
          <Text style={styles.uid}>{i.uid}</Text>
          <Text style={styles.date}>Dernière tentative : {formatDate(i.derniereTentative)}</Text>
          {/* router.push   https://docs.expo.dev/router/navigating-pages/#hrefs-with-dynamic-segments */}
          <TouchableOpacity
            style={styles.bouton}
            onPress={() => router.push({ pathname: "/badge/assigner/[uid]", params: { uid: i.uid } })}
          >
            <Text style={styles.boutonTexte}>Assigner ce badge</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.titre}>🪪 Badges enregistrés ({badges.length})</Text>
      {badges.length === 0 && <Text style={styles.vide}>Aucun badge enregistré.</Text>}
      {badges.map((b) => (
        <BadgeCard
          key={b.uid}
          badge={b}
          nomsCoffres={nomsCoffres}
          onPress={() => router.push({ pathname: "/badge/[uid]", params: { uid: b.uid } })}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f2f2f2" },
  contenu: { paddingBottom: 16 },
  titre: { fontSize: 18, fontWeight: "bold", marginHorizontal: 16, marginTop: 16 },
  inconnu: {
    backgroundColor: "#fff8e1",
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 6,
    borderLeftColor: "#b26a00",
  },
  uid: { fontSize: 16, fontWeight: "bold" },
  date: { color: "#666", marginTop: 2 },
  bouton: { backgroundColor: "#2f95dc", padding: 8, borderRadius: 6, alignItems: "center", marginTop: 8 }, 
  boutonTexte: { color: "#fff", fontWeight: "bold" }, 
  erreur: { color: "red", textAlign: "center", margin: 16 },
  vide: { color: "#666", marginHorizontal: 16, marginTop: 8 },
});