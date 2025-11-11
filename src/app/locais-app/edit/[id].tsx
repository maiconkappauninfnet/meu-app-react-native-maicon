import BottomNavigation from '@/components/BottomNavigation';
import InputText from '@/components/InputText';
import Map from '@/components/MapView';
import { useTheme } from '@/contexts/theme-provider';
import {
  getLocalById,
  updateLocal,
  removeLocalById,
  LocalVisitado,
} from '@/services/locais.service';
import { BlurView } from 'expo-blur';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
} from 'react-native';
import { LatLng } from 'react-native-maps';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useResponsive } from '@/hooks/useResponsive'; // 👈 importa o hook

type MarkerUI = {
  coordinator: LatLng;
};

interface FormState {
  nome: string;
  dataVisita: string;
  nota: string;
  comentario: string;
  marker?: MarkerUI;
}

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme, themeStyle } = useTheme();
  const { isLandscape } = useResponsive(); // 👈 detecta orientação

  const [form, setForm] = useState<FormState>({
    nome: '',
    dataVisita: '',
    nota: '',
    comentario: '',
    marker: undefined,
  });
  const [loading, setLoading] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      try {
        const local = await getLocalById(id);
        if (!mounted) return;
        if (!local) {
          setLoading(false);
          return;
        }

        let markerUI: MarkerUI | undefined;
        if (local.marker) {
          const coord = (local.marker.coordinator as LatLng) ?? (local.marker as any).coordinator;
          if (coord) markerUI = { coordinator: coord };
        }

        setForm({
          nome: local.nome ?? '',
          dataVisita: local.dataVisita ?? '',
          nota: String(local.nota ?? ''),
          comentario: local.comentario ?? '',
          marker: markerUI,
        });
      } catch (err) {
        console.error('Erro ao carregar local:', err);
        Alert.alert('Erro', 'Falha ao carregar o local.');
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleChange = useCallback((key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
      handleChange('dataVisita', formatted);
    }
  };

  const handleNotaChange = (text: string) => {
    const clean = text.replace(/[^0-9.,]/g, '').replace(',', '.');
    let num = parseFloat(clean);
    if (isNaN(num)) num = 0;
    if (num < 0) num = 0;
    if (num > 10) num = 10;
    handleChange('nota', num.toString());
  };

  const handleSave = useCallback(async () => {
    if (!id) return;
    if (!form.nome || !form.dataVisita) {
      Alert.alert('Atenção', 'Preencha Nome e Data da visita.');
      return;
    }

    const notaNum = Number(form.nota);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 10) {
      Alert.alert('Atenção', 'A nota deve estar entre 0 e 10.');
      return;
    }

    let markerForService: LocalVisitado['marker'] | undefined = undefined;
    if (form.marker?.coordinator) {
      markerForService = { coordinator: form.marker.coordinator };
    }

    const payload: LocalVisitado = {
      id,
      nome: form.nome,
      dataVisita: form.dataVisita,
      nota: notaNum,
      comentario: form.comentario,
      marker: markerForService,
    };

    try {
      const ok = await updateLocal(payload);
      if (!ok) {
        Alert.alert('Erro', 'Não foi possível atualizar o local.');
        return;
      }
      Alert.alert('Sucesso', 'Local atualizado com sucesso!');
      router.back();
    } catch (err) {
      console.error('Erro ao salvar local:', err);
      Alert.alert('Erro', 'Ocorreu um erro ao salvar o local.');
    }
  }, [form, id, router]);

  const handleDelete = useCallback(() => {
    Alert.alert('Excluir local', 'Deseja realmente excluir este local?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          if (!id) return;
          const ok = await removeLocalById(id);
          if (!ok) {
            Alert.alert('Erro', 'Não foi possível excluir o local.');
            return;
          }
          Alert.alert('Sucesso', 'Local excluído.');
          router.back();
        },
      },
    ]);
  }, [id, router]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: themeStyle.texto }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={
        theme === 'dark'
          ? require('../../../assets/images/earth-earth-at-night-night-lights-41949.jpeg')
          : require('../../../assets/images/papel-de-parede-mapa-do-mundo-azul-claro.jpg')
      }
      style={styles.background}
      resizeMode="cover"
    >
      <BlurView
        intensity={999}
        tint={theme === 'dark' ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />

      <BottomNavigation
        primaryButton={{ title: 'Salvar', onPress: handleSave }}
        secondaryButton={{ title: 'Excluir', onPress: handleDelete }}
      >
        <View
          style={[
            styles.flexContainer,
            isLandscape && {
              flexDirection: 'row',
              alignItems: 'stretch',
              flex: 1,
              height: '100%',
            },
          ]}
        >
          {/* 🗺️ MAPA */}
          <View
            style={[
              styles.mapWrapper,
              isLandscape
                ? { flex: 1 }
                : { height: 300, marginBottom: 15 },
            ]}
          >
            <Map
              editable
              marker={form.marker}
              region={{
                latitude: form.marker?.coordinator?.latitude ?? -15.78,
                longitude: form.marker?.coordinator?.longitude ?? -47.93,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              onPressMap={({ nativeEvent: { coordinate } }) => {
                setForm((prev) => ({
                  ...prev,
                  marker: { coordinator: coordinate },
                }));
              }}
            />
          </View>

          {/* 📋 FORMULÁRIO */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.formContainer, isLandscape && { flex: 1 }]}
          >
            <ScrollView
              contentContainerStyle={styles.formContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.title, { color: themeStyle.texto }]}>
                Editar Local
              </Text>

              <InputText
                placeholder="Nome do local"
                value={form.nome}
                onChangeText={(t) => handleChange('nome', t)}
              />

              <Pressable onPress={() => setShowDatePicker(true)}>
                <InputText
                  placeholder="Data da visita (dd/mm/aaaa)"
                  value={form.dataVisita}
                  editable={false}
                />
              </Pressable>

              {showDatePicker && (
                <DateTimePicker
                  value={new Date()}
                  mode="date"
                  display="calendar"
                  onChange={handleDateChange}
                />
              )}

              <InputText
                placeholder="Nota (0-10)"
                keyboardType="numeric"
                value={form.nota}
                onChangeText={handleNotaChange}
              />

              <InputText
                placeholder="Comentário"
                numberOfLines={4}
                value={form.comentario}
                onChangeText={(t) => handleChange('comentario', t)}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </BottomNavigation>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flexContainer: { flex: 1, width: '100%' },
  formContainer: { flex: 1, justifyContent: 'flex-start' },
  formContent: { padding: 20, paddingBottom: 120 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  mapWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    flex: 1, // 👈 necessário para paisagem
  },
});
