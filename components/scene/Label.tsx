"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { V3 } from "./layout";

function monoFamily() {
  if (typeof window === "undefined") return "monospace";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
  return v ? `${v}, ui-monospace, monospace` : "ui-monospace, monospace";
}

/** Draws text into a transparent canvas texture. Used for printed markings on the machine. */
export function useTextTexture(
  lines: string[],
  { w = 1024, h = 256, color = "#0A0F1F", size = 0.42, weight = 500, tracking = 0.08, align = "center" as CanvasTextAlign, circle = false } = {},
) {
  const [ready, setReady] = useState(0);
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    const fam = monoFamily();
    document.fonts.load(`${weight} 40px ${fam}`).then(() => setReady((r) => r + 1)).catch(() => {});
  }, [weight]);

  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    const px = Math.round(h * size);
    ctx.font = `${weight} ${px}px ${monoFamily()}`;
    // Canvas letterSpacing is supported in modern browsers.
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${Math.round(px * tracking)}px`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    const x = align === "left" ? h * 0.1 : align === "right" ? w - h * 0.1 : w / 2;
    const lh = px * 1.25;
    const y0 = h / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => ctx.fillText(l, x, y0 + i * lh));
    if (circle) {
      ctx.lineWidth = Math.max(2, h * 0.035);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, h / 2 - ctx.lineWidth, 0, Math.PI * 2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.join("|"), w, h, color, size, weight, tracking, align, circle, ready]);
}

/** A printed label on a flat face. Width and height are in world units. */
export default function Label({
  text,
  position,
  rotation = [0, 0, 0],
  width,
  height,
  color = "#0A0F1F",
  size = 0.5,
  align = "center",
}: {
  text: string | string[];
  position: V3;
  rotation?: V3;
  width: number;
  height: number;
  color?: string;
  size?: number;
  align?: CanvasTextAlign;
}) {
  const lines = Array.isArray(text) ? text : [text];
  const ratio = width / height;
  const texH = 160;
  const tex = useTextTexture(lines, { w: Math.round(texH * ratio), h: texH, color, size, align });
  return (
    <mesh position={position} rotation={rotation} renderOrder={2}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={tex} transparent roughness={0.6} metalness={0} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}
