// Tabs  https://docs.expo.dev/router/advanced/tabs/
// emote par claude
import { Tabs } from "expo-router";
import { Text } from "react-native";
import AppHeader from "@/components/AppHeader";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        // header  https://reactnavigation.org/docs/bottom-tab-navigator/#header
       
        header: ({ options }) => <AppHeader title={options.title ?? ""} />,
      }}
    >
      {/* tabBarIcon  https://reactnavigation.org/docs/bottom-tab-navigator/#tabbaricon */}
      <Tabs.Screen
        name="index"
        options={{ title: "Coffres", tabBarIcon: () => <Text>🔐</Text> }}
      />
      <Tabs.Screen
        name="badges"
        options={{ title: "Badges", tabBarIcon: () => <Text>🪪</Text> }}
      />
      <Tabs.Screen
        name="journal"
        options={{ title: "Journal", tabBarIcon: () => <Text>📜</Text> }}
      />
    </Tabs>
  );
}