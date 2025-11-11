import BottomNavigation from '@/components/BottomNavigation';
import Map from '@/components/MapView';
import { useTheme } from '@/contexts/theme-provider';
import {
    getLocalById,
    removeLocalById,
    LocalVisitado,
} from '@/services/locais.service';
import { BlurView } from 'expo-blur';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    ImageBackground,
    StyleSheet,
    Text,
    View,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { useResponsive } from '@/hooks/useResponsive'; // <-- importa seu hook

export default function ViewLocalScreen() {
    const router = useRouter();
    const { theme, themeStyle } = useTheme();
    const { id } = useLocalSearchParams<{ id: string }>();
    const { isLandscape } = useResponsive(); // <-- usa o hook aqui

    const [local, setLocal] = useState<LocalVisitado | null>(null);
    const [loading, setLoading] = useState(true);

    const handleDeleteLocal = useCallback(async () => {
        Alert.alert(
            'Excluir local',
            'Tem certeza que deseja excluir este local?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: async () => {
                        const removed = await removeLocalById(id);
                        if (!removed) {
                            Alert.alert('Erro', 'Não foi possível remover o local.');
                            return;
                        }
                        Alert.alert('Sucesso', 'Local removido com sucesso!');
                        router.back();
                    },
                },
            ]
        );
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            if (id) {
                getLocalById(id)
                    .then((data) => {
                        if (data) setLocal(data);
                    })
                    .finally(() => setLoading(false));
            }
        }, [id])
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={{ marginTop: 10, color: themeStyle.texto }}>
                    Carregando detalhes...
                </Text>
            </View>
        );
    }

    if (!local) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={{ color: themeStyle.texto }}>Local não encontrado!</Text>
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
                primaryButton={{
                    title: 'Editar',
                    onPress: () => router.push(`/locais-app/edit/${local.id}`),
                }}
                secondaryButton={{
                    title: 'Excluir',
                    onPress: handleDeleteLocal,
                }}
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
                    {local.marker && (
                        <View
                            style={[
                                styles.mapContainer,
                                isLandscape
                                    ? { flex: 1 } // ocupa toda a altura e divide a tela
                                    : { height: 250, marginTop: 20 },
                            ]}
                        >
                            <Map
                                marker={local.marker}
                                region={{
                                    latitude: local.marker.coordinator.latitude,
                                    longitude: local.marker.coordinator.longitude,
                                    latitudeDelta: 0.01,
                                    longitudeDelta: 0.01,
                                }}
                            />
                        </View>
                    )}
                    <ScrollView
                        contentContainerStyle={[
                            styles.scrollContainer,
                            isLandscape && { flex: 1 },
                        ]}
                    >
                        <Text style={[styles.title, { color: themeStyle.texto }]}>
                            {local.nome}
                        </Text>

                        <View style={styles.fieldContainer}>
                            <Text style={[styles.label, { color: themeStyle.subtexto }]}>
                                ID
                            </Text>
                            <Text style={[styles.valueText, { color: themeStyle.texto }]}>
                                {local.id}
                            </Text>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={[styles.label, { color: themeStyle.subtexto }]}>
                                Nome do local
                            </Text>
                            <Text style={[styles.valueText, { color: themeStyle.texto }]}>
                                {local.nome}
                            </Text>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={[styles.label, { color: themeStyle.subtexto }]}>
                                Data da visita
                            </Text>
                            <Text style={[styles.valueText, { color: themeStyle.texto }]}>
                                {local.dataVisita}
                            </Text>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={[styles.label, { color: themeStyle.subtexto }]}>
                                Nota
                            </Text>
                            <Text style={[styles.valueText, { color: themeStyle.texto }]}>
                                {local.nota}
                            </Text>
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={[styles.label, { color: themeStyle.subtexto }]}>
                                Comentário
                            </Text>
                            <Text
                                style={[styles.descriptionText, { color: themeStyle.texto }]}
                            >
                                {local.comentario || 'Sem comentários.'}
                            </Text>
                        </View>
                    </ScrollView>

                </View>
            </BottomNavigation>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    flexContainer: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        padding: 20,
        paddingBottom: 100,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 25,
    },
    fieldContainer: {
        marginBottom: 18,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        paddingBottom: 8,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 3,
    },
    valueText: {
        fontSize: 18,
        fontWeight: '500',
    },
    descriptionText: {
        fontSize: 16,
        lineHeight: 22,
    },
    mapContainer: {
        borderRadius: 12,
        overflow: 'hidden',
        flex: 1, // importante para paisagem
    },
});
