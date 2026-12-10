"use client";

import { Button } from "@/components/ui/button";
import { Image as ImageIcon, FileCode, RefreshCcw } from "lucide-react";
import { useSettings } from "@/contexts";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";

export function ExportControl() {
  const { resetSettings } = useSettings();

  const handleExportSVG = () => {
    const svgElement = document.getElementById("svg-mat");
    if (!(svgElement instanceof SVGSVGElement)) {
      console.error("Unable to export SVG: mat canvas was not found.");
      return;
    }

    try {
      const exportElement = svgElement.cloneNode(true) as SVGSVGElement;
      exportElement.style.removeProperty("background-color");
      exportElement.querySelectorAll(".no-export-handles").forEach((el) => {
        el.setAttribute("display", "none");
      });

      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(exportElement);
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      saveAs(blob, "cutting-mat.svg");
    } catch (err) {
      console.error("Failed to export SVG", err);
    }
  };

  const handleExportPNG = async () => {
    const matElement = document.getElementById("svg-mat");
    if (!(matElement instanceof SVGSVGElement)) {
      console.error("Unable to export PNG: mat canvas was not found.");
      return;
    }

    const handles = Array.from(matElement.querySelectorAll<SVGElement>(".no-export-handles"));
    const previousDisplays = handles.map((handle) => handle.style.display);
    const oldBg = matElement.style.backgroundColor;

    try {
      handles.forEach((handle) => {
        handle.style.display = "none";
      });

      if (oldBg === "white") {
        matElement.style.backgroundColor = "transparent";
      }

      const viewBox = matElement.getAttribute("viewBox");
      const [, , width, height] = (viewBox ?? "").trim().split(/\s+/).map(Number);
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        throw new Error("Mat canvas has invalid export dimensions.");
      }

      const maxDimension = 8_192;
      const maxPixels = 24 * 1024 * 1024;
      const pixelRatio = Math.min(
        2,
        maxDimension / width,
        maxDimension / height,
        Math.sqrt(maxPixels / (width * height))
      );
      const dataUrl = await toPng(matElement as HTMLElement, {
        pixelRatio,
        width,
        height,
        canvasWidth: Math.ceil(width * pixelRatio),
        canvasHeight: Math.ceil(height * pixelRatio),
      });

      saveAs(dataUrl, "cutting-mat.png");
    } catch (err) {
      console.error("Failed to export PNG", err);
    } finally {
      matElement.style.backgroundColor = oldBg;
      handles.forEach((handle, index) => {
        handle.style.display = previousDisplays[index];
      });
    }
  };

  return (
    <div className="space-y-4 pt-2 pb-6">
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={handleExportSVG}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold flex gap-2"
        >
          <FileCode className="w-4 h-4" /> SVG
        </Button>
        <Button onClick={handleExportPNG} variant="outline" className="w-full flex gap-2">
          <ImageIcon className="w-4 h-4" /> PNG
        </Button>
      </div>
      <Button onClick={resetSettings} variant="destructive" className="w-full flex gap-2">
        <RefreshCcw className="w-4 h-4" /> Reset All Settings
      </Button>
    </div>
  );
}
