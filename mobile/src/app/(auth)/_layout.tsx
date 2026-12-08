// Stack  https://docs.expo.dev/router/advanced/stack/
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      {/* Stack.Screen options  https://docs.expo.dev/router/advanced/stack/#configuring-header-bar */}
      <Stack.Screen name="coffre/nouveau" options={{ headerShown: true, title: "Nouveau coffre" }} />
    </Stack>
  );
}