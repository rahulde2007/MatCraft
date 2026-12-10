import { AppSettings } from "@/types";
import { getSafeLineStride, unitToPixels } from "@/utils/svg-utils";
import { useMemo } from "react";

interface Props {
  settings: AppSettings;
  widthPx: number;
  heightPx: number;
}

export function SvgGrid({ settings, widthPx, heightPx }: Props) {
  const { unit } = settings.matSize;
  const majorPx = unitToPixels(settings.grid.majorSize, unit);
  const minorPx = unitToPixels(settings.grid.minorSize, unit);

  // We need to render the lines. Creating paths is more efficient than lots of <line> elements.
  const { minorPath, majorPath } = useMemo(() => {
    let minorPath = "";
    let majorPath = "";

    // Safeguard to prevent infinite loops or excessively long string concatenation
    if (minorPx < 1 || majorPx < 1) {
      return { minorPath, majorPath };
    }

    const minorStride = getSafeLineStride(widthPx, heightPx, minorPx, 5_000);
    const majorStride = getSafeLineStride(widthPx, heightPx, majorPx, 5_000);
    const isMajorLine = (position: number) =>
      Math.abs(position % majorPx) < 0.1 || Math.abs((position % majorPx) - majorPx) < 0.1;

    for (let index = 0; index <= Math.floor(widthPx / minorPx); index += minorStride) {
      const x = index * minorPx;
      if (isMajorLine(x)) continue;
      minorPath += `M ${x} 0 L ${x} ${heightPx} `;
    }

    for (let index = 0; index <= Math.floor(heightPx / minorPx); index += minorStride) {
      const y = index * minorPx;
      if (isMajorLine(y)) continue;
      minorPath += `M 0 ${y} L ${widthPx} ${y} `;
    }

    for (let index = 0; index <= Math.floor(widthPx / majorPx); index += majorStride) {
      const x = index * majorPx;
      majorPath += `M ${x} 0 L ${x} ${heightPx} `;
    }

    for (let index = 0; index <= Math.floor(heightPx / majorPx); index += majorStride) {
      const y = index * majorPx;
      majorPath += `M 0 ${y} L ${widthPx} ${y} `;
    }

    return { minorPath, majorPath };
  }, [minorPx, majorPx, widthPx, heightPx]);

  if (!settings.grid.enabled) return null;

  return (
    <g opacity={settings.grid.opacity}>
      {minorPath && (
        <path
          d={minorPath}
          stroke={settings.grid.color}
          strokeWidth={settings.grid.minorThickness}
          fill="none"
        />
      )}
      {majorPath && (
        <path
          d={majorPath}
          stroke={settings.grid.color}
          strokeWidth={settings.grid.majorThickness}
          fill="none"
        />
      )}
    </g>
  );
}
