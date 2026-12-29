import type { ColorValue, ViewStyle } from "react-native";

type ShadowStyleOptions = {
  color: ColorValue;
  offsetX?: number;
  offsetY?: number;
  opacity?: number;
  radius?: number;
};

function withOpacity(color: ColorValue, opacity: number): ColorValue {
  if (opacity >= 1 || typeof color !== "string") {
    return color;
  }

  if (color.startsWith("#")) {
    const hex = color.slice(1);
    let r = 0;
    let g = 0;
    let b = 0;
    let alpha = 1;

    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8) {
        alpha = parseInt(hex.slice(6, 8), 16) / 255;
      }
    } else {
      return color;
    }

    return `rgba(${r}, ${g}, ${b}, ${alpha * opacity})`;
  }

  const rgba = color.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (rgba) {
    const alpha = rgba[4] !== undefined ? Number(rgba[4]) : 1;
    return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${alpha * opacity})`;
  }

  return color;
}

export function shadowStyle({
  color,
  offsetX = 0,
  offsetY = 0,
  opacity = 1,
  radius = 0,
}: ShadowStyleOptions): Pick<ViewStyle, "boxShadow"> {
  return {
    boxShadow: [
      {
        offsetX,
        offsetY,
        blurRadius: radius,
        color: withOpacity(color, opacity),
      },
    ],
  };
}
