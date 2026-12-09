import { View, Text, StyleSheet, TouchableOpacity } from "react-native"; 
import { Badge } from "@/types/badge";

type BadgeCardProps = {
  badge: Badge;
  nomsCoffres: Record<string, string>; 
  onPress: () => void;
};

// fait par claude pour montrer les badges
export default function BadgeCard({ badge, nomsCoffres, onPress }: BadgeCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.ligne}>
        <Text style={styles.nom}>{badge.nom}</Text>
        <Text style={[styles.etat, badge.actif ? styles.actif : styles.inactif]}>
          {badge.actif ? "✅ Actif" : "🚫 Inactif"}
        </Text>
      </View>
      <Text style={styles.uid}>UID : {badge.uid}</Text>

      {badge.coffres.length === 0 ? (
        <Text style={styles.coffres}>Aucun coffre</Text>
      ) : (
        badge.coffres.map((id) => (
          <Text key={id} style={styles.coffres}>
            🔐 {nomsCoffres[id] ?? id}
          </Text>
        ))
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
  actif: { backgroundColor: "#d4f7d4", color: "#1a7f1a" },
  inactif: { backgroundColor: "#e0e0e0", color: "#555" },
  uid: { color: "#666", marginTop: 4 },
  coffres: { marginTop: 4 },
});