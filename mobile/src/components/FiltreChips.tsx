import { ScrollView, Text, TouchableOpacity, StyleSheet } from "react-native";

type Option = {
  valeur: string; 
  libelle: string;
};

type FiltreChipsProps = {
  titre: string;
  options: Option[];
  selection: string;
  onChange: (valeur: string) => void;
};

export default function FiltreChips({ titre, options, selection, onChange }: FiltreChipsProps) {
  return (
    <>
      <Text style={styles.titre}>{titre}</Text>
      {/* ScrollView horizontal  https://reactnative.dev/docs/scrollview#horizontal */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rangee}>
        {options.map((o) => (
          <TouchableOpacity
            key={o.valeur}
            style={[styles.chip, o.valeur === selection && styles.chipActif]}
            onPress={() => onChange(o.valeur)}
          >
            <Text style={[styles.texte, o.valeur === selection && styles.texteActif]}>{o.libelle}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  titre: { fontWeight: "bold", marginHorizontal: 16, marginTop: 12, marginBottom: 6 },
  rangee: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2f95dc",
    backgroundColor: "#fff",
  },
  chipActif: { backgroundColor: "#2f95dc" },
  texte: { color: "#2f95dc" },
  texteActif: { color: "#fff", fontWeight: "bold" },
});