import { AppSettings } from "@/types";
import { MAX_SVG_GUIDE_LINES, pixelsToUnit, unitToPixels } from "@/utils/svg-utils";
import { useMemo } from "react";

interface Props {
  settings: AppSettings;
  widthPx: number;
  heightPx: number;
}

export function SvgNumbers({ settings, widthPx, heightPx }: Props) {
  const { unit } = settings.matSize;
  const majorPx = unitToPixels(settings.grid.majorSize, unit);
  const { top, bottom, left, right, fontSize, fontFamily, fontColor, fontWeight } =
    settings.numericGuides;

  const margin = Math.max(25, fontSize * 1.8); // offset from the edge

  const labels = useMemo(() => {
    const lbls: {
      x: number;
      y: number;
      text: string;
      anchor: "start" | "end" | "middle";
      baseline: "middle";
    }[] = [];

    if (majorPx < 1) {
      return lbls;
    }

    const horizontalSides = Number(top) + Number(bottom);
    const verticalSides = Number(left) + Number(right);
    const renderedFontSize = fontSize * 1.5;
    const minimumLabelSpacing = renderedFontSize * 2.5;
    const labelStride = Math.max(1, Math.ceil(minimumLabelSpacing / majorPx));
    const estimatedLabelCount =
      Math.ceil(widthPx / (majorPx * labelStride)) * horizontalSides +
      Math.ceil(heightPx / (majorPx * labelStride)) * verticalSides;
    const safeStride =
      estimatedLabelCount > MAX_SVG_GUIDE_LINES
        ? labelStride * Math.ceil(estimatedLabelCount / MAX_SVG_GUIDE_LINES)
        : labelStride;

    // Horizontal labels (Top and Bottom)
    for (let index = 0; index <= Math.floor(widthPx / majorPx); index += safeStride) {
      const x = index * majorPx;
      const val = pixelsToUnit(x, unit);
      // Don't render 0 if it overlaps with Y-axis 0
      if (x === 0 || Math.abs(x - widthPx) < 0.1) continue;

      if (top) {
        lbls.push({
          x,
          y: -margin,
          text: `${Math.round(val * 100) / 100}`,
          anchor: "middle",
          baseline: "middle",
        });
      }
      if (bottom) {
        lbls.push({
          x,
          y: heightPx + margin,
          text: `${Math.round(val * 100) / 100}`,
          anchor: "middle",
          baseline: "middle",
        });
      }
    }

    // Vertical labels (Left and Right)
    for (let index = 0; index <= Math.floor(heightPx / majorPx); index += safeStride) {
      const y = index * majorPx;
      // Invert Y value calculation so 0 is at the bottom
      const yFromBottom = heightPx - y;
      const val = pixelsToUnit(yFromBottom, unit);
      if (yFromBottom === 0 || Math.abs(yFromBottom - heightPx) < 0.1) continue;

      if (left) {
        lbls.push({
          x: -margin,
          y,
          text: `${Math.round(val * 100) / 100}`,
          anchor: "middle",
          baseline: "middle",
        });
      }
      if (right) {
        lbls.push({
          x: widthPx + margin,
          y,
          text: `${Math.round(val * 100) / 100}`,
          anchor: "middle",
          baseline: "middle",
        });
      }
    }

    return lbls;
  }, [majorPx, widthPx, heightPx, unit, top, bottom, left, right, fontSize, margin]);

  if (!settings.numericGuides.enabled) return null;

  return (
    <g fill={fontColor} fontFamily={fontFamily} fontSize={fontSize * 1.5} fontWeight={fontWeight}>
      {labels.map((lbl, idx) => (
        <text
          key={idx}
          x={lbl.x}
          y={lbl.y}
          textAnchor={lbl.anchor}
          alignmentBaseline={lbl.baseline}
        >
          {lbl.text}
        </text>
      ))}
    </g>
  );
}
