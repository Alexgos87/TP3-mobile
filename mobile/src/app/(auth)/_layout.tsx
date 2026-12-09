// Stack  https://docs.expo.dev/router/advanced/stack/
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    // headerBackTitle  https://reactnavigation.org/docs/native-stack-navigator/#headerbacktitle
    <Stack screenOptions={{ headerShown: false, headerBackTitle: "Retour" }}>
      <Stack.Screen name="(tabs)" />
      {/* Stack.Screen options  https://docs.expo.dev/router/advanced/stack/#configuring-header-bar */}
      <Stack.Screen name="coffre/nouveau" options={{ headerShown: true, title: "Nouveau coffre" }} />
      <Stack.Screen name="coffre/[id]" options={{ headerShown: true, title: "Détails du coffre" }} />
      <Stack.Screen name="coffre/modifier/[id]" options={{ headerShown: true, title: "Modifier le coffre" }} />
      <Stack.Screen name="badge/assigner/[uid]" options={{ headerShown: true, title: "Assigner un badge" }} />
      <Stack.Screen name="badge/[uid]" options={{ headerShown: true, title: "Modifier le badge" }} />
    </Stack>
  );
}