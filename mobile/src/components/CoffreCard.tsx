import { View, Text, StyleSheet } from "react-native";
import { Coffre } from "@/types/coffre";

type CoffreCardProps = {
  coffre: Coffre;
};

export default function CoffreCard({ coffre }: CoffreCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.nom}>{coffre.nom}</Text>
      <Text style={styles.id}>ID : {coffre.id}</Text>
    </View>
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
  nom: { fontSize: 18, fontWeight: "bold" },
  id: { color: "#666", marginTop: 4 },
});