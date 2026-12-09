import { View, Text, StyleSheet } from "react-native";
import { Evenement } from "@/types/evenement";
import { infoEvenement } from "@/constants/evenements";
import { formatDate } from "@/utils/formatDate";

type EvenementRowProps = {
  evenement: Evenement;
  nomCoffre: string;
  nomPersonne: string | null; 
};

export default function EvenementRow({ evenement, nomCoffre, nomPersonne }: EvenementRowProps) {
  const info = infoEvenement(evenement.type);

  // reste fait par claude 
  return (
    <View style={[styles.ligne, { borderLeftColor: info.couleur }]}>
      <Text style={styles.icone}>{info.icone}</Text>
      <View style={styles.texte}>
        <Text style={[styles.libelle, { color: info.couleur }]}>{info.libelle}</Text>
        <Text style={styles.detail}>
          🔐 {nomCoffre}
          {nomPersonne !== null ? "  ·  👤 " + nomPersonne : ""}
        </Text>
        <Text style={styles.date}>{formatDate(evenement.horodatage)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 6,
  },
  icone: { fontSize: 24, marginRight: 12 },
  texte: { flex: 1 },
  libelle: { fontSize: 16, fontWeight: "bold" },
  detail: { color: "#333", marginTop: 2 },
  date: { color: "#888", marginTop: 2, fontSize: 12 },
});