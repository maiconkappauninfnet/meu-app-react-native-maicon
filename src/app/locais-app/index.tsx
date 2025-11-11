import FloatButton from "@/components/FloatButton";
import { useResponsive } from "@/hooks/useResponsive";
import InputSearch from "@/components/InputSearch";
import { useTheme } from "@/contexts/theme-provider";
import { useRouter } from "expo-router";
import { Asset } from "expo-asset";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ImageBackground,
    StyleSheet,
    Text,
    View,
} from "react-native";
import MapView, { LatLng } from "react-native-maps";
import Map from "../../components/MapView";
import { useLocais } from "@/hooks/useLocais";
import CardCustom from "@/components/Card";

const lightBackground = Asset.fromModule(
    require("../../assets/images/papel-de-parede-mapa-do-mundo-azul-claro.jpg")
).uri;
const darkBackground = Asset.fromModule(
    require("../../assets/images/earth-earth-at-night-night-lights-41949.jpeg")
).uri;

export default function Home() {
    const { isTablet, moderateScale, isLandscape } = useResponsive();
    const router = useRouter();
    const { locais, isLoading } = useLocais();
    const [searchText, setSearchText] = useState<string | null>(null);
    const mapRef = useRef<MapView>(null);

    const { theme, themeStyle } = useTheme();
    const isDark = theme === "dark";

    // 🔍 Filtra locais pelo nome ou comentário
    const locaisFiltrados = useMemo(() => {
        if (!searchText) return locais;
        const searchLower = searchText.toLowerCase();
        return locais.filter(
            (local) =>
                local.nome.toLowerCase().includes(searchLower) ||
                local.comentario.toLowerCase().includes(searchLower)
        );
    }, [locais, searchText]);

    const handleChangeSearchInput = useCallback((newValue: string) => {
        setSearchText(newValue);
    }, []);

    const handleClickCreate = useCallback(() => {
        router.push("/locais-app/create");
    }, [router]);

    const locaisComMarcador = locaisFiltrados.filter((l) => l.marker?.coordinator);

    useEffect(() => {
        if (mapRef.current && locaisComMarcador.length > 0) {
            const coords = locaisComMarcador.map(
                (l) => l.marker!.coordinator as LatLng
            );
            mapRef.current.fitToCoordinates(coords, {
                edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
                animated: true,
            });
        }
    }, [locaisComMarcador]);

    return (
        <ImageBackground
            source={isDark ? { uri: darkBackground } : { uri: lightBackground }}
            style={styles.background}
            blurRadius={5}
        >
            <View
                style={[
                    styles.overlay,
                    {
                        backgroundColor: isDark
                            ? "rgba(0, 0, 0, 0.4)"
                            : "rgba(255, 255, 255, 0.52)",
                    },
                ]}
            >
                <Text style={[styles.title, { color: themeStyle.texto }]}>
                    🌍 Locais Visitados
                </Text>
                <Text style={[styles.subtitle, { color: themeStyle.subtexto }]}>
                    Explore os lugares que marcaram sua jornada
                </Text>

                {isLoading ? (
                    <ActivityIndicator
                        size="large"
                        color={themeStyle.primary}
                        style={{ marginTop: 40 }}
                    />
                ) : (
                    <View style={{ flex: 1, width: "100%" }}>
                        {/* 🔍 Campo de busca */}
                        <View style={styles.searchContainer}>
                            <InputSearch
                                onChange={handleChangeSearchInput}
                                value={searchText || ""}
                                onClickClear={() => setSearchText(null)}
                                placeholder="Pesquisar locais..."
                            />
                        </View>

                        {/* 📍 Conteúdo principal (lista + mapa) */}
                        <View
                            style={[
                                {
                                    flex: 1,
                                    width: "100%",
                                    flexDirection: isLandscape ? "row" : "column",
                                    gap: 10,
                                },
                            ]}
                        >
                            {isLandscape ? (
                                <>
                                    {/* 🗺️ Mapa ocupa toda a largura e altura */}
                                    <View
                                        style={[
                                            styles.mapContainer,
                                            {
                                                flex: 1,
                                                width: "100%",
                                                height: "100%",
                                                marginBottom: 0,
                                            },
                                        ]}
                                    >
                                        <Map
                                            markers={locaisFiltrados
                                                .filter((l) => l.marker?.coordinator)
                                                .map((l) => ({
                                                    id: l.id,
                                                    coordinator: l.marker!.coordinator,
                                                    title: l.nome,
                                                    description: `Nota: ${l.nota}/10`,
                                                    onPress: () =>
                                                        router.push(`/locais-app/view/${l.id}`),
                                                }))}
                                        />
                                    </View>

                                    {/* 📋 Lista de locais (ao lado) */}
                                    <View
                                        style={[
                                            styles.listContainer,
                                            { flex: 1, marginTop: 0, width: "100%" },
                                        ]}
                                    >
                                        {locaisFiltrados.length === 0 ? (
                                            <Text
                                                style={[styles.emptyText, { color: themeStyle.subtexto }]}
                                            >
                                                Nenhum local encontrado
                                            </Text>
                                        ) : (
                                            <FlatList
                                                data={locaisFiltrados}
                                                keyExtractor={(item) => String(item.id)}
                                                renderItem={({ item }) => (
                                                    <CardCustom
                                                        title={item.nome}
                                                        description={`Visitado em: ${item.dataVisita}\nNota: ${item.nota}/10`}
                                                        onClickCard={() =>
                                                            router.push(`/locais-app/view/${item.id}`)
                                                        }
                                                        icon={{
                                                            name: "location-sharp",
                                                            color: themeStyle.subtexto,
                                                        }}
                                                    />
                                                )}
                                            />
                                        )}
                                    </View>
                                </>
                            ) : (
                                <>
                                    {/* 🗺️ Mapa em cima no retrato */}
                                    <View style={styles.mapContainer}>
                                        <Map
                                            markers={locaisFiltrados
                                                .filter((l) => l.marker?.coordinator)
                                                .map((l) => ({
                                                    id: l.id,
                                                    coordinator: l.marker!.coordinator,
                                                    title: l.nome,
                                                    description: `Nota: ${l.nota}/10`,
                                                    onPress: () =>
                                                        router.push(`/locais-app/view/${l.id}`),
                                                }))}
                                        />
                                    </View>

                                    {/* 📋 Lista abaixo */}
                                    <View style={styles.listContainer}>
                                        {locaisFiltrados.length === 0 ? (
                                            <Text
                                                style={[styles.emptyText, { color: themeStyle.subtexto }]}
                                            >
                                                Nenhum local encontrado
                                            </Text>
                                        ) : (
                                            <FlatList
                                                data={locaisFiltrados}
                                                keyExtractor={(item) => String(item.id)}
                                                renderItem={({ item }) => (
                                                    <CardCustom
                                                        title={item.nome}
                                                        description={`Visitado em: ${item.dataVisita}\nNota: ${item.nota}/10`}
                                                        onClickCard={() =>
                                                            router.push(`/locais-app/view/${item.id}`)
                                                        }
                                                        icon={{
                                                            name: "location-sharp",
                                                            color: themeStyle.subtexto,
                                                        }}
                                                    />
                                                )}
                                            />
                                        )}
                                    </View>
                                </>
                            )}
                        </View>
                    </View>
                )}

                <FloatButton onPress={handleClickCreate} />
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1 },
    overlay: {
        flex: 1,
        alignItems: "center",
        paddingHorizontal: 15,
        paddingTop: 50,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 5,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 20,
    },
    searchContainer: {
        width: "100%",
        marginBottom: 10,
    },
    mapContainer: {
        borderRadius: 15,
        overflow: "hidden",
        height: 250,
        marginBottom: 15,
    },
    listContainer: {
        flex: 1,
        width: "100%",
        marginTop: 5,
    },
    emptyText: {
        textAlign: "center",
        marginTop: 40,
        fontSize: 16,
    },
});
