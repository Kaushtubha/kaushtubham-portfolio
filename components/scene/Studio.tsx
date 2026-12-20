"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Environment, Lightformer } from "@react-three/drei";
import { TONES } from "./materials";

/** Seamless studio sweep: a floor that curves up into a back wall. */
function sweepGeometry(width = 60, depth = 26, radius = 7, height = 22) {
  const profile: THREE.Vector2[] = [];
  // From the front of the floor to the back, then around the curve and up the wall (x = z-ish, y = height).
  profile.push(new THREE.Vector2(depth, 0));
  profile.push(new THREE.Vector2(0, 0));
  const steps = 32;
  for (let i = 1; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    profile.push(new THREE.Vector2(-Math.sin(a) * radius, radius - Math.cos(a) * radius));
  }
  profile.push(new THREE.Vector2(-radius, height));
  const pos: number[] = [];
  const idx: number[] = [];
  const cols = 2;
  profile.forEach((p) => {
    for (let c = 0; c < cols; c++) {
      const x = -width / 2 + (c / (cols - 1)) * width;
      pos.push(x, p.y, p.x);
    }
  });
  for (let i = 0; i < profile.length - 1; i++) {
    const a = i * cols;
    const b = (i + 1) * cols;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function gelTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  // Smooth light falloff (approximately inverse-square with a soft edge).
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    grd.addColorStop(u, `rgba(255,255,255,${Math.pow(1 - u, 2.2).toFixed(3)})`);
  }
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Gel({ color, position, scale, opacity }: { color: string; position: [number, number, number]; scale: [number, number]; opacity: number }) {
  const tex = useMemo(() => gelTexture(), []);
  return (
    <mesh position={position} scale={[scale[0], scale[1], 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export default function Studio({ arches = true }: { arches?: boolean }) {
  const sweep = useMemo(() => sweepGeometry(), []);
  const wall = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#E6EAF1", roughness: 0.95, metalness: 0 }),
    [],
  );

  return (
    <>
      <color attach="background" args={["#EEF1F6"]} />
      <fog attach="fog" args={["#EEF1F6", 24, 50]} />

      {/* Reflections and soft fill come from studio light panels, not a downloaded HDR. */}
      <Environment resolution={512} frames={1} environmentIntensity={0.75}>
        <color attach="background" args={["#7d8391"]} />
        {/* Key: large softbox upper left */}
        <Lightformer form="rect" intensity={4} position={[-7, 7, 5]} scale={[10, 6, 1]} target={[0, 0, 0]} />
        {/* Front softbox so token faces read in full colour */}
        <Lightformer form="rect" intensity={1.6} position={[3, 3, 10]} scale={[10, 5, 1]} target={[0, 1, 0]} />
        {/* Fill: weaker panel on the right */}
        <Lightformer form="rect" intensity={0.6} position={[9, 3, 4]} scale={[6, 8, 1]} target={[0, 0, 0]} />
        {/* Rim from behind */}
        <Lightformer form="rect" intensity={1.8} position={[0, 5, -9]} scale={[14, 3, 1]} target={[0, 0, 0]} />
        {/* Top strip for crisp highlights on chrome and lacquer */}
        <Lightformer form="rect" intensity={1.6} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[12, 1.2, 1]} />
        {/* Floor bounce */}
        <Lightformer form="rect" intensity={0.3} position={[0, -4, 3]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} color="#ffffff" />
      </Environment>

      {/* One key light from the upper left: every shadow falls to the right. */}
      <directionalLight
        position={[-8, 8.5, 4.5]}
        intensity={5.5}
        color="#fffaf2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-intensity={1}
        shadow-radius={6}
      />
      

      <mesh geometry={sweep} material={wall} position={[0, 0, -4.5]} receiveShadow />

      {arches && (
        <group>
          {/* Far plane: coloured gel light spilling onto the backdrop, soft and out of focus. */}
          <Gel color={TONES.blue} position={[7.5, 4.8, -10.9]} scale={[18, 13]} opacity={0.85} />
          <Gel color={TONES.pink} position={[17, 1.2, -10.7]} scale={[12, 8]} opacity={0.6} />
        </group>
      )}
    </>
  );
}
