import { Tabs } from "expo-router";
import { House, Users, Plane, Wallet } from "lucide-react-native";
import { useColors } from "../../src/ui";
export default function Nav() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card },
      }}
    >
      {(["index", "travellers", "trips", "wallet"] as const).map((n, i) => {
        const Icon = [House, Users, Plane, Wallet][i];
        return (
          <Tabs.Screen
            key={n}
            name={n}
            options={{
              title: ["Home", "Travellers", "Trips", "Wallet"][i],
              tabBarIcon: ({ color, size }) => (
                <Icon color={color} size={size} />
              ),
            }}
          />
        );
      })}
    </Tabs>
  );
}
