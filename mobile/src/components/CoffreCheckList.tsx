import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { Coffre } from "@/types/coffre";

type CoffreCheckListProps = {
  coffres: Coffre[];
  coches: Record<string, boolean>; 
  onToggle: (id: string) => void;
};

export default function CoffreCheckList({ coffres, coches, onToggle }: CoffreCheckListProps) {
  return (
    <>
      {coffres.map((c) => (
        <TouchableOpacity
          key={c.id}
          style={[styles.ligne, coches[c.id] && styles.ligneCochee]}
          onPress={() => onToggle(c.id)}
        >
          <Text style={styles.case}>{coches[c.id] ? "☑️" : "⬜"}</Text>
          <Text style={styles.nom}>{c.nom}</Text>
        </TouchableOpacity>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  ligneCochee: { borderColor: "#2f95dc", backgroundColor: "#eaf4fc" },
  case: { fontSize: 20, marginRight: 12 },
  nom: { fontSize: 16 },
});