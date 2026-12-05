// Tabs : https://docs.expo.dev/router/advanced/tabs/
// Les icônes sont des émojis creer par claude 
import { Tabs } from "expo-router";
import { Text } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs>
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