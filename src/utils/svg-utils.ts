import { MatSize, Unit } from "@/types";

export const DPI = 96;
export const MAX_MAT_DIMENSION = 1000;
export const MAX_SVG_GUIDE_LINES = 10_000;

export function normalizeMatSize(matSize: Partial<MatSize>): MatSize {
  const normalizeDimension = (value: number | undefined, fallback: number) =>
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(MAX_MAT_DIMENSION, Math.max(1, value))
      : fallback;

  const unit =
    matSize.unit === "mm" || matSize.unit === "cm" || matSize.unit === "inch" ? matSize.unit : "cm";

  return {
    unit,
    width: normalizeDimension(matSize.width, 50),
    height: normalizeDimension(matSize.height, 35),
  };
}

export function getSafeLineStride(
  widthPx: number,
  heightPx: number,
  intervalPx: number,
  maxLines = MAX_SVG_GUIDE_LINES
): number {
  if (
    !Number.isFinite(widthPx) ||
    !Number.isFinite(heightPx) ||
    !Number.isFinite(intervalPx) ||
    intervalPx <= 0 ||
    maxLines <= 0
  ) {
    return 1;
  }

  const lineCount = Math.floor(widthPx / intervalPx) + Math.floor(heightPx / intervalPx) + 2;
  return Math.max(1, Math.ceil(lineCount / maxLines));
}

export function unitToPixels(value: number, unit: Unit): number {
  switch (unit) {
    case "inch":
      return value * DPI;
    case "cm":
      return (value * DPI) / 2.54;
    case "mm":
      return (value * DPI) / 25.4;
    default:
      return value;
  }
}

export function pixelsToUnit(value: number, unit: Unit): number {
  switch (unit) {
    case "inch":
      return value / DPI;
    case "cm":
      return (value * 2.54) / DPI;
    case "mm":
      return (value * 25.4) / DPI;
    default:
      return value;
  }
}

export function formatUnit(value: number): string {
  // Round to 2 decimal places if needed
  return Math.round(value * 100) / 100 + "";
}
