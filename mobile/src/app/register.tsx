// Page d'inscription reprise du TP1
// mots de passe masqués liens de la doc mis à jour pour le SDK 58 correction Choisis un avatar 
// claude a juste adapter 
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/hooks/useAuth";

export default function Register() {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [avatar, setAvatar] = useState<string>("");
  const [error, setError] = useState<string>("");

  // launchImageLibraryAsync  https://docs.expo.dev/versions/latest/sdk/imagepicker/#usage
  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    // Permission caméra  https://docs.expo.dev/versions/latest/sdk/imagepicker/#imagepickerrequestcamerapermissionsasync
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    // granted  https://docs.expo.dev/versions/latest/sdk/imagepicker/#permissionresponse
    if (!permission.granted) {
      setError("Permission de la caméra refusée");
      return;
    }
    // launchCameraAsync  https://docs.expo.dev/versions/latest/sdk/imagepicker/#imagepickerlaunchcameraasyncoptions
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleRegister = () => {
    if (firstName === "") {
      setError("Entre ton prénom");
      return;
    }
    if (lastName === "") {
      setError("Entre ton nom de famille");
      return;
    }
    if (email === "") {
      setError("Entre ton courriel");
      return;
    }
    if (password === "") {
      setError("Entre un mot de passe");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne sont pas pareils");
      return;
    }
    if (avatar === "") {
      setError("Choisis un avatar");
      return;
    }

    register(email, password, firstName, lastName, avatar).then((result) => {
      if (!result.success) {
        setError(result.error);
      }
    });
  };

  // Le CSS a été fait avec l'IA au TP1 
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Créer un compte</Text>

      {avatar !== "" ? (
        <Image source={{ uri: avatar }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, { backgroundColor: "#ccc" }]} />
      )}

      <View style={styles.avatarButtons}>
        <TouchableOpacity onPress={pickFromGallery}>
          <Text style={styles.link}>Galerie</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={takePhoto}>
          <Text style={styles.link}>Prendre une photo</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Prénom"
        placeholderTextColor="#666"
        value={firstName}
        onChangeText={setFirstName}
      />

      <TextInput
        style={styles.input}
        placeholder="Nom de famille"
        placeholderTextColor="#666"
        value={lastName}
        onChangeText={setLastName}
      />

      {/* autoCapitalize et keyboardType  https://reactnative.dev/docs/textinput */}
      <TextInput
        style={styles.input}
        placeholder="Courriel"
        placeholderTextColor="#666"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      {/* secureTextEntry  https://reactnative.dev/docs/textinput#securetextentry */}
      <TextInput
        style={styles.input}
        placeholder="Mot de passe (6 caractères minimum)"
        placeholderTextColor="#666"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmer le mot de passe"
        placeholderTextColor="#666"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      {error !== "" && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Créer mon compte</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace("/login")}>
        <Text style={styles.link}>J'ai déjà un compte</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: "center", backgroundColor: "#f2f2f2" },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 24 },
  avatar: { width: 100, height: 100, borderRadius: 50, alignSelf: "center" },
  avatarButtons: { flexDirection: "row", justifyContent: "space-around", marginBottom: 16 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  error: { color: "red", textAlign: "center", marginBottom: 12 },
  button: { backgroundColor: "#2f95dc", padding: 12, borderRadius: 6, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold" },
  link: { color: "#2f95dc", textAlign: "center", marginTop: 16 },
});