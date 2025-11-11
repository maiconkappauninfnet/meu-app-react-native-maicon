import { useEffect, useState } from "react";
import { useWindowDimensions, Platform } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";

// Escalas automáticas (pode ajustar se quiser)
const guidelineBaseWidth = 375;  // iPhone X width base
const guidelineBaseHeight = 812; // iPhone X height base

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    width < height ? "portrait" : "landscape"
  );

  // Detectar rotação
  useEffect(() => {
    const sub = ScreenOrientation.addOrientationChangeListener((evt) => {
      const o = evt.orientationInfo.orientation;
      if (
        o === ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
        o === ScreenOrientation.Orientation.LANDSCAPE_RIGHT
      ) {
        setOrientation("landscape");
      } else {
        setOrientation("portrait");
      }
    });

    return () => ScreenOrientation.removeOrientationChangeListener(sub);
  }, []);

  const isTablet = Math.min(width, height) >= 768;

  // Funções para escala de tamanho/fonte
  const scale = (size: number) => (width / guidelineBaseWidth) * size;
  const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
  const moderateScale = (size: number, factor = 0.5) =>
    size + (scale(size) - size) * factor;

  return {
    width,
    height,
    isTablet,
    orientation,
    scale,
    verticalScale,
    moderateScale,
    isLandscape: orientation === "landscape",
  };
}
