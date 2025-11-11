import { useEffect, useMemo, useRef } from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import MapView, { LatLng, MapPressEvent, Marker, Region } from "react-native-maps";
import { useRouter } from "expo-router";
import { useResponsive } from "@/hooks/useResponsive";

export interface MarkerProps {
  id?: string;
  coordinator?: LatLng;
  title?: string;
  description?: string;
}

const INITIAL_REGION: Region = {
  latitude: -8.855493291654001,
  longitude: -54.04380818637636,
  latitudeDelta: 5,
  longitudeDelta: 5,
};

export default function Map({
  region,
  onPressMap,
  onChangeMarkerTitle,
  onChangeMarkerDescription,
  marker,
  markers,
  editable,
}: {
  region?: Partial<Region>;
  onPressMap?: (event: MapPressEvent) => void;
  onChangeMarkerTitle?: (text: string) => void;
  onChangeMarkerDescription?: (text: string) => void;
  marker?: MarkerProps;
  markers?: MarkerProps[];
  editable?: boolean;
}) {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { isLandscape } = useResponsive();

  const computedRegion: Region = useMemo(() => {
    if (markers && markers.length > 0) {
      const validCoords = markers.map((m) => m.coordinator).filter((c): c is LatLng => !!c);
      if (validCoords.length === 0) return INITIAL_REGION;
      const latitudes = validCoords.map((c) => c.latitude);
      const longitudes = validCoords.map((c) => c.longitude);
      const minLat = Math.min(...latitudes);
      const maxLat = Math.max(...latitudes);
      const minLng = Math.min(...longitudes);
      const maxLng = Math.max(...longitudes);
      const centerLat = (minLat + maxLat) / 2;
      const centerLng = (minLng + maxLng) / 2;
      return {
        latitude: centerLat,
        longitude: centerLng,
        latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.05),
        longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.05),
      };
    }

    if (marker?.coordinator) {
      return {
        latitude: marker.coordinator.latitude,
        longitude: marker.coordinator.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }

    return {
      latitude: region?.latitude || INITIAL_REGION.latitude,
      longitude: region?.longitude || INITIAL_REGION.longitude,
      latitudeDelta: region?.latitudeDelta || INITIAL_REGION.latitudeDelta,
      longitudeDelta: region?.longitudeDelta || INITIAL_REGION.longitudeDelta,
    };
  }, [markers, marker, region]);

  useEffect(() => {
    if (!mapRef.current || !markers || markers.length === 0) return;
    const validCoords = markers.map((m) => m.coordinator).filter((c): c is LatLng => !!c);
    if (validCoords.length === 0) return;
    setTimeout(() => {
      try {
        mapRef.current?.fitToCoordinates(validCoords, {
          edgePadding: { top: 60, right: 60, bottom: 60, left: 60 },
          animated: true,
        });
      } catch (err) {
        console.warn("fitToCoordinates error:", err);
      }
    }, 300);
  }, [markers]);

  // estilos dinâmicos
  const containerStyle: ViewStyle = isLandscape
    ? styles.containerLandscape
    : styles.containerPortrait;

  const mapStyle: ViewStyle = isLandscape
    ? { flex: 1, height: "100%", width: "100%" }
    : { width: "100%", height: 250 };

  return (
    <View style={[containerStyle, styles.wrapper]}>
      <MapView
        ref={mapRef}
        style={[mapStyle, styles.map]}
        initialRegion={computedRegion}
        showsUserLocation
        onPress={onPressMap}
      >
        {markers &&
          markers
            .filter((m) => !!m.coordinator)
            .map((m, i) => (
              <Marker
                key={m.id || i}
                coordinate={m.coordinator!}
                title={m.title}
                description={m.description}
                onPress={() => {
                  if (m.id) router.push(`/locais-app/view/${m.id}`);
                }}
              />
            ))}

        {(!markers || markers.length === 0) && marker?.coordinator && (
          <Marker
            coordinate={marker.coordinator}
            title={marker.title}
            description={marker.description}
          />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 10,
  },
  containerLandscape: {
    flex: 1,
    width: "100%",
    height: "100%", // ocupa a tela inteira no modo horizontal
  },
  containerPortrait: {
    width: "100%",
    height: 250,
  },
  map: {
    flex: 1,
  },
});
