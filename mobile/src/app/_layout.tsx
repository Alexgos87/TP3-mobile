//  Repris du TP1.
import { AuthContextProvider } from "@/contexts/AuthContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <AuthContextProvider>
      {/* Stack : https://docs.expo.dev/router/advanced/stack/ */}
      <Stack />
    </AuthContextProvider>
  );
}