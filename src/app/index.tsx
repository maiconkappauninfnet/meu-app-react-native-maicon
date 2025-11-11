import { useCallback } from "react";
import { StyleSheet, View, Text, ImageBackground, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Asset } from "expo-asset";

const backgroundImage = Asset.fromModule(require("../assets/images/papel-de-parede-mapa-do-mundo-azul-claro.jpg")).uri;

export default function Index() {
  const router = useRouter();

  const handleClickButtonTodoApp = useCallback(() => {
    router.replace("/locais-app");
  }, [router]);

  return (
    <ImageBackground source={{ uri: backgroundImage }} style={styles.background} blurRadius={5}>
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>🌍</Text>
          <Text style={styles.title}> Locais Visitados</Text>
          <Text style={styles.subtitle}>
            Registre e visualize no mapa todos os lugares marcantes da sua jornada.
          </Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleClickButtonTodoApp}>
          <Text style={styles.buttonText}>Explorar Agora</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    width: "100%"
    // paddingHorizontal: 35,
  },
  header: {
    marginBottom: 50,
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 1,
  },
  subtitle: {
    color: "#ddd",
    fontSize: 16,
    textAlign: "center",
    maxWidth: 320,
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    paddingHorizontal: 50,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});
