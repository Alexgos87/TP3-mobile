import { View, Text, TouchableOpacity, Image, StyleSheet, Modal } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
// useSafeAreaInsets  https://docs.expo.dev/versions/latest/sdk/safe-area-context/
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/useAuth";

type AppHeaderProps = {
  title: string;
};

export default function AppHeader({ title }: AppHeaderProps) {
  const { avatar, logout } = useAuth();
  // Modal  https://reactnative.dev/docs/modal
  const [menuVisible, setMenuVisible] = useState<boolean>(false);
  // pour ne pas ecrire sous lencoche du telephone 
  const insets = useSafeAreaInsets();

  // Types litteraux  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types
  const goTo = (path: "/" | "/badges" | "/journal") => {
    setMenuVisible(false);
    // router.navigate  https://docs.expo.dev/versions/latest/sdk/router/#imperativerouter
    router.navigate(path);
  };

  const handleLogout = () => {
    setMenuVisible(false);
    logout();
  };

  // Le CSS a été fait avec l'IA au TP1
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <Text style={styles.title}>{title}</Text>

      <TouchableOpacity onPress={() => setMenuVisible(true)}>
        {/* Cercle gris tant que l'avatar n'est pas chargé evite un avertissement ( demnander a claude) */}
        {avatar !== "" ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
      </TouchableOpacity>

      <Modal visible={menuVisible} transparent onRequestClose={() => setMenuVisible(false)}>
        <TouchableOpacity style={styles.overlay} onPress={() => setMenuVisible(false)}>
          <View style={[styles.menu, { top: insets.top + 56 }]}>
            <TouchableOpacity onPress={() => goTo("/")}>
              <Text style={styles.menuItem}>🔐 Coffres</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo("/badges")}>
              <Text style={styles.menuItem}>🪪 Badges</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => goTo("/journal")}>
              <Text style={styles.menuItem}>📜 Journal</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout}>
              <Text style={styles.logout}>Se déconnecter</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  title: { fontSize: 20, fontWeight: "bold" },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#ccc" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.2)" },
  menu: { position: "absolute", right: 16, backgroundColor: "#fff", padding: 8, width: 200, borderRadius: 6 },
  menuItem: { padding: 10 },
  logout: { padding: 10, color: "red" },
});