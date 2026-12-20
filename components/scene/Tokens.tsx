"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { tokenGeometry } from "./geometry";
import { R, T } from "./layout";
import { PRIORITY, sampleToken, TIMELINE } from "./loop";
import { inkEnamel, TONES } from "./materials";
import { useTextTexture } from "./Label";
import type { TimeRef } from "./Machine";

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

/** Printed priority mark ("P1"…"P4" in a ring) on both faces of a token. */
function PriorityMark({ n }: { n: number }) {
  const tex = useTextTexture([`P${n}`], { w: 256, h: 256, size: 0.3, weight: 500, tracking: 0.02, circle: true, color: "#0A0F1F" });
  const y = T / 2 - 0.014 + 0.0015;
  return (
    <>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, side * y, 0]} rotation={[side === 1 ? -Math.PI / 2 : Math.PI / 2, 0, side === 1 ? 0 : Math.PI]} renderOrder={2}>
          <circleGeometry args={[0.135, 48]} />
          <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} opacity={0.9} />
        </mesh>
      ))}
    </>
  );
}

export default function Tokens({ time }: { time: TimeRef }) {
  const geo = useMemo(() => tokenGeometry(), []);
  const ink = useMemo(() => inkEnamel(), []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const bands = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(
    () =>
      TIMELINE.tracks.map(
        () =>
          new THREE.MeshPhysicalMaterial({
            color: TONES.yellow,
            roughness: 0.32,
            clearcoat: 1,
            clearcoatRoughness: 0.03,
          }),
      ),
    [],
  );

  const quatStand = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), []);
  const quatFlat = useMemo(() => new THREE.Quaternion(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const qSpin = useMemo(() => new THREE.Quaternion(), []);
  const qRoll = useMemo(() => new THREE.Quaternion(), []);
  const Y = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const Z = useMemo(() => new THREE.Vector3(0, 0, 1), []);

  useFrame(() => {
    const t = time.current;
    TIMELINE.tracks.forEach((_, id) => {
      const g = groups.current[id];
      if (!g) return;
      const s = sampleToken(id, t);
      g.visible = s.scale > 0.001;
      if (!g.visible) return;
      g.position.set(s.p[0], s.p[1], s.p[2]);
      // Orientation: standing ↔ flat, plus spin in a bay and roll down the chute.
      q.copy(quatStand).slerp(quatFlat, s.flat);
      qSpin.setFromAxisAngle(Y, s.spin);
      qRoll.setFromAxisAngle(Z, s.rollAngle);
      g.quaternion.copy(qRoll).multiply(qSpin).multiply(q);
      const sq = s.squash;
      g.scale.set(s.scale * (1 + sq * 0.5), s.scale * (1 - sq), s.scale * (1 + sq * 0.5));
      tmpA.set(TONES[s.fromTone]);
      tmpB.set(TONES[s.tone]);
      // Snap colour changes over the middle of the segment so it never passes through muddy in-betweens.
      const m = Math.min(1, Math.max(0, (s.toneMix - 0.35) / 0.3));
      mats[id].color.copy(tmpA.lerp(tmpB, m * m * (3 - 2 * m)));
      // A touch of self-illumination keeps lacquer colours true under the neutral tone mapping.
      mats[id].emissive.copy(mats[id].color).multiplyScalar(0.1);
      const b = bands.current[id];
      if (b) b.visible = s.band;
    });
  });

  return (
    <group>
      {TIMELINE.tracks.map((_, id) => (
        <group
          key={id}
          ref={(g) => {
            groups.current[id] = g;
          }}
          visible={false}
        >
          <mesh geometry={geo} material={mats[id]} castShadow receiveShadow />
          <PriorityMark n={PRIORITY[id]} />
          <mesh
            ref={(m) => {
              bands.current[id] = m;
            }}
            rotation={[Math.PI / 2, 0, 0]}
            material={ink}
            visible={false}
            castShadow
          >
            <torusGeometry args={[R - 0.006, 0.02, 16, 96]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
