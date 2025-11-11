import { useEffect, useState } from "react";
import { useWindowDimensions, Platform } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";


const guidelineBaseWidth = 375;  
const guidelineBaseHeight = 812; 

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const [orientation, setOrientation] = useState<"portrait" | "landscape">(
    width < height ? "portrait" : "landscape"
  );

 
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
