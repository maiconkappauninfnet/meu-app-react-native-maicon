import { useTheme } from "@/contexts/theme-provider";
import { Stack } from "expo-router";
import { View, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback } from "react";

export default function RootLayout() {
  const { theme, themeStyle, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // 🌗 Botão do cabeçalho para trocar tema
  const HeaderRight = useCallback(() => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginRight: 12,
      }}
    >
      <Pressable
        onPress={toggleTheme}
        style={{
          padding: 6,
          borderRadius: 20,
          backgroundColor: isDark ? "#444" : "#e6e6e6",
        }}
      >
        <MaterialCommunityIcons
          name={isDark ? "white-balance-sunny" : "moon-waning-crescent"}
          size={24}
          color={isDark ? "#FFD700" : "#333"}
        />
      </Pressable>
    </View>
  ), [isDark, toggleTheme]);

  return (
    <Stack
      screenOptions={{
        headerTintColor: themeStyle.texto,
        headerStyle: {
          backgroundColor: themeStyle.background,
        },
        headerTitleStyle: {
          color: themeStyle.texto,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Home",
          headerRight: HeaderRight,
        }}
      />
      <Stack.Screen
        name="create"
        options={{
          title: "Novo Local",
          headerRight: HeaderRight,
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          title: "Configurações",
          headerRight: HeaderRight,
        }}
      />
      <Stack.Screen
        name="view/[id]"
        options={{
          title: "Detalhes do Local",
          headerRight: HeaderRight,
        }}
      />
      <Stack.Screen
        name="edit/[id]"
        options={{
          title: "Editar Local",
          headerRight: HeaderRight,
        }}
      />
    </Stack>
  );
}
