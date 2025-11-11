import { createLocal } from "@/services/locais.service";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useTheme } from "@/contexts/theme-provider";
import { BlurView } from "expo-blur";
import InputText from "@/components/InputText";
import BottomNavigation from "@/components/BottomNavigation";
import Map from "@/components/MapView";
import { useResponsive } from "@/hooks/useResponsive";
import type { LatLng } from "react-native-maps";

export default function CreateLocal() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [dataVisitaDate, setDataVisitaDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [nota, setNota] = useState("");
  const [comentario, setComentario] = useState("");
  const [marker, setMarker] = useState<LatLng | null>(null);
  const [region, setRegion] = useState<any>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const { theme, themeStyle } = useTheme();
  const { isLandscape } = useResponsive();

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permissão negada", "Ative o acesso à localização.");
          setLoadingLocation(false);
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        const coords: LatLng = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
        setMarker(coords);
        setRegion({
          ...coords,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } catch {
        Alert.alert("Erro", "Não foi possível obter a localização atual.");
      } finally {
        setLoadingLocation(false);
      }
    })();
  }, []);

  function formatarData(date: Date | null) {
    if (!date) return "";
    const d = String(date.getDate()).padStart(2, "0");
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  }

  function handleNotaChange(text: string) {
    const onlyNums = text.replace(/[^0-9.,]/g, "");
    if (onlyNums === "") {
      setNota("");
      return;
    }
    const normalized = onlyNums.replace(",", ".");
    const parsed = Number(normalized);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(0, Math.min(10, parsed));
    setNota(String(clamped).replace(".", ","));
  }

  function onDateChange(event: DateTimePickerEvent, selected?: Date | undefined) {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (selected) setDataVisitaDate(selected);
  }

  async function handleSalvar() {
    if (!nome.trim()) return Alert.alert("Atenção", "Preencha o nome do local.");
    if (!dataVisitaDate) return Alert.alert("Atenção", "Selecione a data da visita.");
    if (nota === "") return Alert.alert("Atenção", "Informe a nota (0 a 10).");

    const notaNumber = Number(String(nota).replace(",", "."));
    if (Number.isNaN(notaNumber) || notaNumber < 0 || notaNumber > 10) {
      Alert.alert("Atenção", "Nota inválida. Informe um número entre 0 e 10.");
      return;
    }

    const novoLocal = {
      nome: nome.trim(),
      dataVisita: formatarData(dataVisitaDate),
      nota: notaNumber,
      comentario: comentario.trim(),
      marker: marker
        ? { coordinator: { latitude: marker.latitude, longitude: marker.longitude } }
        : undefined,
    };

    try {
      const ok = await createLocal(novoLocal);
      if (ok) {
        Alert.alert("Sucesso", "Local salvo com sucesso!");
        router.back();
      } else {
        Alert.alert("Erro", "Falha ao salvar local.");
      }
    } catch {
      Alert.alert("Erro", "Falha ao salvar local.");
    }
  }

  return (
    <ImageBackground
      source={
        theme === 'dark'
          ? require('../../assets/images/earth-earth-at-night-night-lights-41949.jpeg')
          : require('../../assets/images/papel-de-parede-mapa-do-mundo-azul-claro.jpg')
      }
      style={styles.background}
      resizeMode="cover"
    >
      <BlurView
        intensity={999}
        tint={theme === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />

      <BottomNavigation
        primaryButton={{ title: "Salvar Local", onPress: handleSalvar }}
        secondaryButton={{ title: "Cancelar", onPress: () => router.back() }}
      >
        <View
          style={[
            styles.flexContainer,
            isLandscape && {
              flexDirection: "row",
              alignItems: "stretch",
              height: "100%",
            },
          ]}
        >
          {/* 🗺️ MAPA */}
          <View
            style={[
              styles.mapContainer,
              isLandscape
                ? { flex: 1, height: "100%" }
                : { height: 250, marginBottom: 15 },
            ]}
          >
            {region && (
              <Map
                region={region}
                marker={marker ? { coordinator: marker } : undefined}
                editable
                onPressMap={(e) => setMarker(e.nativeEvent.coordinate)}
              />
            )}
          </View>

          {/* 📋 FORMULÁRIO */}
          <View style={[styles.formContainer, isLandscape && { flex: 1 }]}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              <InputText
                placeholder="Nome do local"
                value={nome}
                onChangeText={setNome}
              />

              <TouchableOpacity
                style={[
                  styles.dateInput,
                  {
                    backgroundColor: themeStyle.card,
                    borderColor: themeStyle.cardBorder,
                  },
                ]}
                onPress={() => setShowDatePicker(true)}
              >
                <Text
                  style={{
                    color: dataVisitaDate ? themeStyle.texto : themeStyle.subtexto,
                  }}
                >
                  {dataVisitaDate
                    ? formatarData(dataVisitaDate)
                    : "Selecione a data da visita"}
                </Text>
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={dataVisitaDate || new Date()}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "calendar"}
                  onChange={onDateChange}
                />
              )}

              <InputText
                placeholder="Nota (0 a 10)"
                keyboardType="numeric"
                value={nota}
                onChangeText={handleNotaChange}
              />

              <InputText
                placeholder="Comentário"
                value={comentario}
                onChangeText={setComentario}
              />
            </ScrollView>
          </View>
        </View>
      </BottomNavigation>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: "100%", height: "100%" },
  flexContainer: {
    flex: 1,
    width: "100%",
  },
  mapContainer: {
    borderRadius: 10,
    overflow: "hidden",
  },
  formContainer: {
    flex: 1,
    justifyContent: "flex-start",
  },
  dateInput: {
    justifyContent: "center",
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
});
