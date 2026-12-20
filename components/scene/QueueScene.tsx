"use client";

import { memo, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import Machine, { type TimeRef } from "./Machine";
import Tokens from "./Tokens";
import Studio from "./Studio";
import Effects, { type FocusRef } from "./Effects";
import { tokenGeometry } from "./geometry";
import { TONES } from "./materials";
import { SHOTS, SHOWCASE, type Shot } from "./shots";
import { useTextTexture } from "./Label";
import { T } from "./layout";

export { SHOTS };
export type { Shot };
export type ShotRef = { current: Shot };

const dbg = (): Record<string, boolean> => {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  return { noFx: q.has("noFx") };
};

/** Advances the shared clock while playing. */
function Clock({ time, playing, speed }: { time: TimeRef; playing: { current: boolean }; speed: number }) {
  useFrame((_, dt) => {
    if (playing.current) time.current += Math.min(dt, 1 / 20) * speed;
  });
  return null;
}

/** Applies the current shot to the camera every frame (so a scroll timeline can drive it). */
function CameraRig({ shot, focus }: { shot: ShotRef; focus: FocusRef }) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const f = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const s = shot.current;
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(s.pos[0], s.pos[1], s.pos[2]);
    target.set(s.target[0], s.target[1], s.target[2]);
    cam.lookAt(target);
    // Narrow screens: widen a little so the machine still fits.
    const narrow = size.width / size.height < 1.2;
    cam.fov = s.fov * (narrow ? 1.35 : 1);
    cam.filmOffset = narrow ? 0 : (s.offset ?? 0);
    cam.updateProjectionMatrix();
    f.set(s.focus[0], s.focus[1], s.focus[2]);
    focus.current.distance = cam.position.distanceTo(f);
    focus.current.range = s.range ?? 4;
    focus.current.bokeh = s.bokeh ?? 3;
  });
  return null;
}

/** A token near the lens, out of focus, crossing the lower-right corner of the frame (wide shots only). */
function NearToken({ shot }: { shot: ShotRef }) {
  const geo = useMemo(() => tokenGeometry(), []);
  const ref = useRef<THREE.Mesh>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  const { camera, size } = useThree();
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const cam = camera as THREE.PerspectiveCamera;
    // Slide it out of frame as the camera leaves the wide shot.
    tgt.set(...shot.current.target);
    const wideness = Math.min(1, Math.max(0, (cam.position.distanceTo(tgt) - 7) / 4));
    m.visible = wideness > 0.02;
    const d = 3.2;
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * d;
    const halfW = halfH * (size.width / size.height);
    v.set(halfW * (0.86 + (1 - wideness) * 0.6), -halfH * 0.78, -d).applyMatrix4(cam.matrixWorld);
    m.position.copy(v);
    m.quaternion.copy(cam.quaternion);
    m.rotateX(1.05);
    m.rotateZ(0.45);
  });
  return (
    <mesh ref={ref} geometry={geo} scale={0.95}>
      <meshPhysicalMaterial color={TONES.blue} emissive={TONES.blue} emissiveIntensity={0.1} roughness={0.32} clearcoat={1} clearcoatRoughness={0.03} />
    </mesh>
  );
}

/** The showcase token: a blue job standing on a small chrome stand, the target of the final camera push. */
function Showcase() {
  const geo = useMemo(() => tokenGeometry(), []);
  const tex = useTextTexture(["NEXT"], { w: 256, h: 256, size: 0.22, circle: true, color: "#ffffff" });
  return (
    <group position={SHOWCASE}>
      <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <meshPhysicalMaterial color={TONES.blue} emissive={TONES.blue} emissiveIntensity={0.1} roughness={0.32} clearcoat={1} clearcoatRoughness={0.03} />
      </mesh>
      <mesh position={[0, 0, T / 2 - 0.012]} renderOrder={2}>
        <circleGeometry args={[0.135, 48]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} opacity={0.95} />
      </mesh>
      <mesh position={[0, -0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.2, 0.06, 48]} />
        <meshStandardMaterial color="#F4F6FA" metalness={1} roughness={0.22} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.16, -0.26, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.14, 12]} />
          <meshStandardMaterial color="#F4F6FA" metalness={1} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

function QueueScene({
  time,
  playing = true,
  playingRef,
  speed = 1.35,
  shot = SHOTS.wide,
  shotRef,
  quality = "high",
  near = true,
  arches = true,
  preserve = false,
  active = true,
  onReady,
  onDecline,
}: {
  time?: TimeRef;
  playing?: boolean;
  playingRef?: { current: boolean };
  speed?: number;
  shot?: Shot;
  shotRef?: ShotRef;
  quality?: "high" | "medium";
  near?: boolean;
  arches?: boolean;
  preserve?: boolean;
  active?: boolean;
  onReady?: () => void;
  onDecline?: () => void;
}) {
  const own = useRef(0);
  const clock = time ?? own;
  const ownShot = useRef<Shot>(shot);
  const ownPlaying = useRef(playing);
  ownPlaying.current = playing;
  useEffect(() => {
    ownShot.current = shot;
  }, [shot]);
  const sRef = shotRef ?? ownShot;
  const pRef = playingRef ?? ownPlaying;
  const focus = useRef({ distance: 12, range: 4, bokeh: 3 });
  const [dpr, setDpr] = useState(quality === "high" ? 1.5 : 1.25);

  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: shot.pos, fov: shot.fov, near: 0.1, far: 80 }}
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: preserve,
        toneMapping: THREE.NoToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute("aria-hidden", "true");
        // Report once the first frames are drawn so the page can cross-fade from the still image.
        let n = 0;
        const tick = () => (++n > 3 ? onReady?.() : requestAnimationFrame(tick));
        requestAnimationFrame(tick);
      }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr((d) => Math.max(1, d - 0.25));
          onDecline?.();
        }}
        flipflops={3}
      />
      <Clock time={clock} playing={pRef} speed={speed} />
      <CameraRig shot={sRef} focus={focus} />
      <Suspense fallback={null}>
        <Studio arches={arches} />
        <Machine time={clock} quality={quality} />
        <Tokens time={clock} />
        <Showcase />
        {near && <NearToken shot={sRef} />}
        {!dbg().noFx && <Effects quality={quality} focus={focus} />}
      </Suspense>
    </Canvas>
  );
}

export default memo(QueueScene);
