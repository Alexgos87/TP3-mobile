import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Coffre } from "@/types/coffre";
import { Mesure } from "@/types/mesure";
import { formatDate } from "@/utils/formatDate";

type CoffreCardProps = {
  coffre: Coffre;
  ouvert: boolean;
  derniereMesure: Mesure | null;
  onPress: () => void;
};

export default function CoffreCard({ coffre, ouvert, derniereMesure, onPress }: CoffreCardProps) {
  const horsLimites =
    derniereMesure !== null &&
    (derniereMesure.temperature < coffre.tempMin || derniereMesure.temperature > coffre.tempMax);

  // toute claude pour le css et les emoji
  return (
    // TouchableOpacity pour rendre la carte cliquable  https://reactnative.dev/docs/touchableopacity
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.ligne}>
        <Text style={styles.nom}>{coffre.nom}</Text>
        <Text style={[styles.etat, ouvert ? styles.ouvert : styles.ferme]}>
          {ouvert ? "🔓 Ouvert" : "🔒 Fermé"}
        </Text>
      </View>

      <Text style={styles.id}>ID : {coffre.id}</Text>

      {derniereMesure === null ? (
        <Text style={styles.temp}>🌡️ Aucune mesure</Text>
      ) : (
        <Text style={[styles.temp, horsLimites && styles.alerte]}>
          🌡️ {derniereMesure.temperature} °C, le {formatDate(derniereMesure.horodatage)}
          {horsLimites ? "  ⚠️ hors limites" : ""}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  ligne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  nom: { fontSize: 18, fontWeight: "bold" },
  etat: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, overflow: "hidden", fontWeight: "bold" },
  ouvert: { backgroundColor: "#d4f7d4", color: "#1a7f1a" },
  ferme: { backgroundColor: "#e0e0e0", color: "#333" },
  id: { color: "#666", marginTop: 4 },
  temp: { marginTop: 8 },
  alerte: { color: "red", fontWeight: "bold" },
});