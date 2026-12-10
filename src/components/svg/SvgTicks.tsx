import { AppSettings } from "@/types";
import { getSafeLineStride, unitToPixels } from "@/utils/svg-utils";
import { useMemo } from "react";

interface Props {
  settings: AppSettings;
  widthPx: number;
  heightPx: number;
}

export function SvgTicks({ settings, widthPx, heightPx }: Props) {
  const { unit } = settings.matSize;
  const intervalPx = unitToPixels(settings.edgeTicks.interval, unit);
  const majorPx = unitToPixels(settings.grid.majorSize, unit);

  const tickLen = unitToPixels(settings.edgeTicks.length, "mm");

  const path = useMemo(() => {
    let p = "";

    if (intervalPx < 1 || majorPx < 1) {
      return p;
    }

    const stride = getSafeLineStride(widthPx, heightPx, intervalPx, 5_000);

    const addTick = (
      x: number,
      y: number,
      isVertical: boolean,
      position: "Outside" | "Inside" | "Both",
      isMajor: boolean
    ) => {
      let x1 = x,
        y1 = y,
        x2 = x,
        y2 = y;

      // Major ticks are twice as long
      const currentTickLen = isMajor ? tickLen * 2 : tickLen;

      if (isVertical) {
        if (y === 0) {
          // Top edge
          if (position === "Inside" || position === "Both") y2 += currentTickLen;
          if (position === "Outside" || position === "Both") y1 -= currentTickLen;
        } else {
          // Bottom edge
          if (position === "Inside" || position === "Both") y1 -= currentTickLen;
          if (position === "Outside" || position === "Both") y2 += currentTickLen;
        }
      } else {
        if (x === 0) {
          // Left edge
          if (position === "Inside" || position === "Both") x2 += currentTickLen;
          if (position === "Outside" || position === "Both") x1 -= currentTickLen;
        } else {
          // Right edge
          if (position === "Inside" || position === "Both") x1 -= currentTickLen;
          if (position === "Outside" || position === "Both") x2 += currentTickLen;
        }
      }

      p += `M ${x1} ${y1} L ${x2} ${y2} `;
    };

    // Top and Bottom edges
    for (let index = 0; index <= Math.floor(widthPx / intervalPx); index += stride) {
      const x = index * intervalPx;
      const isMajor = Math.abs(x % majorPx) < 0.1 || Math.abs((x % majorPx) - majorPx) < 0.1;
      addTick(x, 0, true, settings.edgeTicks.position, isMajor);
      addTick(x, heightPx, true, settings.edgeTicks.position, isMajor);
    }

    // Left and Right edges
    for (let index = 0; index <= Math.floor(heightPx / intervalPx); index += stride) {
      const y = index * intervalPx;
      const isMajor = Math.abs(y % majorPx) < 0.1 || Math.abs((y % majorPx) - majorPx) < 0.1;
      addTick(0, y, false, settings.edgeTicks.position, isMajor);
      addTick(widthPx, y, false, settings.edgeTicks.position, isMajor);
    }

    return p;
  }, [intervalPx, majorPx, widthPx, heightPx, tickLen, settings.edgeTicks.position]);

  if (!settings.edgeTicks.enabled) return null;

  return (
    <path
      d={path}
      stroke={settings.grid.color}
      strokeWidth={settings.edgeTicks.width}
      fill="none"
    />
  );
}
