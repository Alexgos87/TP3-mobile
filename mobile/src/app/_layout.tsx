//  Repris du TP1
import { AuthContextProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { router, Stack, useSegments } from "expo-router";
import { useEffect } from "react";

function MainLayout() {
  const { isAuthenticated } = useAuth();
  // useSegments  https://docs.expo.dev/router/reference/hooks/#usesegments
  const segments = useSegments();

  useEffect(() => {
    if (isAuthenticated === undefined) return;

    const surPageConnexion = segments[0] === "login" || segments[0] === "register";

    if (!isAuthenticated && !surPageConnexion) {
      router.replace("/login");
    } else if (isAuthenticated && surPageConnexion) {
      router.replace("/");
    }
  }, [isAuthenticated, segments]);

  // Stack  https://docs.expo.dev/router/advanced/stack/
  // headerShown  false faire lavatar pas oublier 
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthContextProvider>
      <MainLayout />
    </AuthContextProvider>
  );
}