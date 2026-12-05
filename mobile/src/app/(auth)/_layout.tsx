// Stack  https://docs.expo.dev/router/advanced/stack/
import { Stack } from "expo-router";

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}