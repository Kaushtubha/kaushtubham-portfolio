"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, N8AO, SMAA, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";

export type FocusRef = { current: { distance: number; range: number; bokeh: number } };

export default function Effects({ quality = "high", focus }: { quality?: "high" | "medium"; focus: FocusRef }) {
  const dof = useRef<DepthOfFieldEffect>(null);
  useFrame(() => {
    const d = dof.current;
    if (!d) return;
    d.cocMaterial.worldFocusDistance = focus.current.distance;
    d.cocMaterial.worldFocusRange = focus.current.range;
    d.bokehScale = focus.current.bokeh;
  });

  if (quality === "medium") {
    return (
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={0.5} intensity={2.2} distanceFalloff={0.5} quality="performance" halfRes />
        <Bloom luminanceThreshold={1.1} intensity={0.55} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <SMAA />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={0.5} intensity={2.4} distanceFalloff={0.5} quality="high" denoiseRadius={10} />
      <DepthOfField ref={dof} worldFocusDistance={12} worldFocusRange={4} bokehScale={3} resolutionScale={0.5} />
      <Bloom luminanceThreshold={1.05} luminanceSmoothing={0.15} intensity={0.7} mipmapBlur />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <SMAA />
    </EffectComposer>
  );
}
