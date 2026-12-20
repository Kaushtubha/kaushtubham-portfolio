"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  BAY_X,
  BAY_TOP,
  BAY_Z_POS,
  BOARD,
  CHUTE_END,
  CHUTE_TOP,
  CRADLES,
  DLQ,
  GATE,
  PEDESTAL,
  PLINTH,
  R,
  T,
  TOP,
  TRAY,
  type V3,
} from "./layout";
import { domeGeometry, trayGeometry } from "./geometry";
import Label from "./Label";
import { brushed, ceramic, ceramicWarmShadow, chrome, inkEnamel, TONES } from "./materials";
import { domeLift, gateClosed, lamp } from "./loop";

export type TimeRef = { current: number };

const CUP_ARC = Math.PI * 0.5;

function Rod({ from, to, radius = 0.018, mat }: { from: V3; to: V3; radius?: number; mat: THREE.Material }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos: a.add(b).multiplyScalar(0.5), quat, len };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} castShadow receiveShadow material={mat}>
      <cylinderGeometry args={[radius, radius, len, 20]} />
    </mesh>
  );
}

function Fastener({ position, mat }: { position: V3; mat: THREE.Material }) {
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow>
      <cylinderGeometry args={[0.035, 0.035, 0.02, 24]} />
    </mesh>
  );
}

export default function Machine({ time, quality = "high" }: { time: TimeRef; quality?: "high" | "medium" }) {
  const noGlass = typeof window !== "undefined" && window.location.search.includes("noGlass");
  const mats = useMemo(
    () => ({
      ceramic: ceramic(),
      inset: ceramicWarmShadow(),
      chrome: chrome(),
      brushed: brushed(),
      ink: inkEnamel(),
    }),
    [],
  );
  const dome = useMemo(() => domeGeometry(), []);
  const tray = useMemo(() => trayGeometry(TRAY.size[0], TRAY.size[2], TRAY.size[1]), []);
  const dlq = useMemo(() => trayGeometry(DLQ.size[0], DLQ.size[2], DLQ.size[1]), []);

  const domeRefs = useRef<(THREE.Group | null)[]>([]);
  const lampRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lampMats = useMemo(
    () => BAY_X.map(() => new THREE.MeshStandardMaterial({ color: "#1b2030", emissive: TONES.green, emissiveIntensity: 2, roughness: 0.2 })),
    [],
  );
  const ringTop = useRef<THREE.Mesh>(null);
  const ringBot = useRef<THREE.Mesh>(null);

  const green = useMemo(() => new THREE.Color(TONES.green), []);
  const pink = useMemo(() => new THREE.Color(TONES.pink), []);

  useFrame(() => {
    const t = time.current;
    BAY_X.forEach((_, b) => {
      const g = domeRefs.current[b];
      if (g) g.position.y = BAY_TOP + domeLift(b, t) * 1.0;
      const l = lamp(b, t);
      const m = lampMats[b];
      if (l.tone === "off") {
        m.emissiveIntensity = 0;
        m.color.set("#2a2f3d");
      } else {
        m.emissive.copy(l.tone === "pink" ? pink : green);
        m.emissiveIntensity = 0.4 + l.level * 5;
        m.color.set("#1b2030");
      }
    });
    const c = gateClosed(t);
    const open = 0.17 * (1 - c);
    if (ringTop.current) {
      ringTop.current.position.y = GATE[1] + open;
      ringTop.current.rotation.z = -0.35 * (1 - c);
    }
    if (ringBot.current) {
      ringBot.current.position.y = GATE[1] - open;
      ringBot.current.rotation.z = Math.PI + 0.35 * (1 - c);
    }
  });

  const boardFront = BOARD.pos[2] + BOARD.size[2] / 2;
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ];

  return (
    <group>
      {/* Plinth with a recessed shadow-line band */}
      <RoundedBox args={PLINTH.size} radius={0.12} smoothness={8} position={PLINTH.pos} material={mats.ceramic} castShadow receiveShadow />
      <RoundedBox
        args={[PLINTH.size[0] + 0.02, 0.05, PLINTH.size[2] + 0.02]}
        radius={0.02}
        smoothness={4}
        position={[PLINTH.pos[0], 0.09, PLINTH.pos[2]]}
        material={mats.inset}
      />

      {/* Heap board: the binary tree of cradles */}
      <RoundedBox args={BOARD.size} radius={0.1} smoothness={8} position={BOARD.pos} material={mats.ceramic} castShadow receiveShadow />
      <RoundedBox
        args={[BOARD.size[0] - 0.24, BOARD.size[1] - 0.24, 0.04]}
        radius={0.06}
        smoothness={6}
        position={[BOARD.pos[0], BOARD.pos[1], boardFront + 0.0]}
        material={mats.inset}
        receiveShadow
      />
      {/* Tree edges printed on the panel, socket to socket */}
      {edges.map(([a, b]) => {
        const A = CRADLES[a];
        const B = CRADLES[b];
        const dx = B[0] - A[0];
        const dy = B[1] - A[1];
        const len = Math.hypot(dx, dy) - 2 * (R + 0.03);
        return (
          <mesh
            key={`${a}-${b}`}
            position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, boardFront + 0.022]}
            rotation={[0, 0, Math.atan2(dy, dx)]}
          >
            <boxGeometry args={[len, 0.026, 0.004]} />
            <meshStandardMaterial color="#9AA3B3" roughness={0.6} />
          </mesh>
        );
      })}
      {CRADLES.map((c, i) => (
        <group key={i} position={[c[0], c[1], c[2]]}>
          {/* Recessed socket on the panel */}
          <mesh position={[0, 0, boardFront + 0.006 - c[2]]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <cylinderGeometry args={[R + 0.01, R + 0.01, 0.012, 64]} />
            <meshPhysicalMaterial color="#DCE1E9" roughness={0.5} clearcoat={0.3} />
          </mesh>
          {/* Chrome cup the token rests in */}
          <mesh rotation={[0, 0, (3 * Math.PI) / 2 - CUP_ARC / 2]} material={mats.chrome} castShadow receiveShadow>
            <torusGeometry args={[R + 0.035, 0.024, 18, 64, CUP_ARC]} />
          </mesh>
          {[-1, 1].map((sd) => {
            const ang = (3 * Math.PI) / 2 + sd * (CUP_ARC / 2);
            return (
              <mesh key={sd} position={[Math.cos(ang) * (R + 0.035), Math.sin(ang) * (R + 0.035), 0]} material={mats.chrome} castShadow>
                <sphereGeometry args={[0.028, 20, 12]} />
              </mesh>
            );
          })}
        </group>
      ))}
      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sy], i) => (
        <Fastener
          key={i}
          position={[BOARD.pos[0] + sx * (BOARD.size[0] / 2 - 0.16), BOARD.pos[1] + sy * (BOARD.size[1] / 2 - 0.16), boardFront + 0.03]}
          mat={mats.chrome}
        />
      ))}

      {/* Intake: hopper on a column, and a two-rail chute down to the tree */}
      <RoundedBox
        args={[0.5, CHUTE_TOP[1] - TOP, 0.5]}
        radius={0.08}
        smoothness={6}
        position={[CHUTE_TOP[0] - 0.32, TOP + (CHUTE_TOP[1] - TOP) / 2, BOARD.pos[2]]}
        material={mats.ceramic}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.82, 0.42, 0.62]}
        radius={0.1}
        smoothness={6}
        position={[CHUTE_TOP[0] - 0.24, CHUTE_TOP[1] + 0.12, CHUTE_TOP[2] - 0.05]}
        material={mats.ceramic}
        castShadow
        receiveShadow
      />
      {[-1, 1].map((s) => (
        <Rod
          key={s}
          from={[CHUTE_TOP[0] + 0.05, CHUTE_TOP[1] - R - 0.02, CHUTE_TOP[2] + s * 0.085]}
          to={[CHUTE_END[0] + 0.12, CHUTE_END[1] - R - 0.02, CHUTE_END[2] + s * 0.085]}
          radius={0.02}
          mat={mats.chrome}
        />
      ))}

      {/* Lock gate: two half rings on a post */}
      <RoundedBox
        args={[0.34, GATE[1] - TOP - 0.42, 0.34]}
        radius={0.07}
        smoothness={6}
        position={[GATE[0], TOP + (GATE[1] - TOP - 0.42) / 2, GATE[2] - 0.12]}
        material={mats.ceramic}
        castShadow
        receiveShadow
      />
      <mesh ref={ringTop} position={[GATE[0], GATE[1], GATE[2]]} material={mats.chrome} castShadow>
        <torusGeometry args={[R + 0.07, 0.05, 24, 72, Math.PI]} />
      </mesh>
      <mesh ref={ringBot} position={[GATE[0], GATE[1], GATE[2]]} rotation={[0, 0, Math.PI]} material={mats.chrome} castShadow>
        <torusGeometry args={[R + 0.07, 0.05, 24, 72, Math.PI]} />
      </mesh>

      {/* Worker bays */}
      {BAY_X.map((x, b) => (
        <group key={b}>
          <RoundedBox
            args={PEDESTAL.size}
            radius={0.1}
            smoothness={8}
            position={[x, TOP + PEDESTAL.size[1] / 2, BAY_Z_POS]}
            material={mats.ceramic}
            castShadow
            receiveShadow
          />
          {/* Turntable */}
          <mesh position={[x, BAY_TOP + 0.012, BAY_Z_POS]} material={mats.brushed} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.36, 0.03, 72]} />
          </mesh>
          {/* Fork that holds the token on its edge */}
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[x + sd * 0.2, BAY_TOP + 0.13, BAY_Z_POS]} material={mats.chrome} castShadow>
              <cylinderGeometry args={[0.016, 0.02, 0.17, 16]} />
            </mesh>
          ))}
          {/* Lamp with bezel */}
          <mesh
            ref={(m) => {
              lampRefs.current[b] = m;
            }}
            position={[x - 0.28, TOP + 0.3, BAY_Z_POS + PEDESTAL.size[2] / 2 + 0.012]}
            material={lampMats[b]}
          >
            <sphereGeometry args={[0.045, 32, 16]} />
          </mesh>
          <mesh
            position={[x - 0.28, TOP + 0.3, BAY_Z_POS + PEDESTAL.size[2] / 2 + 0.006]}
            material={mats.chrome}
          >
            <torusGeometry args={[0.058, 0.012, 12, 40]} />
          </mesh>
          {/* Printed worker label */}
          <Label
            text={`WORKER 0${b + 1}`}
            position={[x + 0.12, TOP + 0.3, BAY_Z_POS + PEDESTAL.size[2] / 2 + 0.003]}
            width={0.52}
            height={0.1}
            size={0.55}
            align="left"
          />
          {/* Glass dome */}
          <group
            ref={(g) => {
              domeRefs.current[b] = g;
            }}
            position={[x, BAY_TOP, BAY_Z_POS]}
          >
            <mesh geometry={dome} castShadow={false}>
              <meshPhysicalMaterial
                color="#ffffff"
                transmission={quality === "high" && !noGlass ? 1 : 0}
                transparent={quality !== "high" || noGlass}
                opacity={quality === "high" && !noGlass ? 1 : 0.32}
                roughness={0.06}
                thickness={0.12}
                ior={1.45}
                metalness={0}
                clearcoat={1}
                clearcoatRoughness={0.05}
                specularIntensity={1}
              />
            </mesh>
            <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
              <torusGeometry args={[0.49, 0.022, 12, 72]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Completed tray and dead-letter tray */}
      <mesh geometry={tray} position={[TRAY.pos[0], TOP, TRAY.pos[2]]} material={mats.ceramic} castShadow receiveShadow />
      <mesh position={[TRAY.pos[0], TOP + 0.005, TRAY.pos[2]]} material={mats.inset} receiveShadow>
        <boxGeometry args={[TRAY.size[0] - 0.1, 0.01, TRAY.size[2] - 0.1]} />
      </mesh>
      <mesh geometry={dlq} position={[DLQ.pos[0], TOP, DLQ.pos[2]]} material={mats.ceramic} castShadow receiveShadow />
      <mesh position={[DLQ.pos[0], TOP + 0.005, DLQ.pos[2]]} material={mats.inset} receiveShadow>
        <boxGeometry args={[DLQ.size[0] - 0.1, 0.01, DLQ.size[2] - 0.1]} />
      </mesh>
      {/* Printed markings */}
      <mesh position={[DLQ.pos[0] - DLQ.size[0] / 2 + 0.16, TOP + 0.09, DLQ.pos[2] + DLQ.size[2] / 2 + 0.023]}>
        <boxGeometry args={[0.1, 0.035, 0.008]} />
        <meshPhysicalMaterial color={TONES.pink} roughness={0.25} clearcoat={1} />
      </mesh>
      <Label
        text="DEAD LETTER"
        position={[DLQ.pos[0] + 0.08, TOP + 0.09, DLQ.pos[2] + DLQ.size[2] / 2 + 0.024]}
        width={0.72}
        height={0.08}
        size={0.6}
        align="left"
      />
      <mesh position={[TRAY.pos[0] - TRAY.size[0] / 2 + 0.16, TOP + 0.09, TRAY.pos[2] + TRAY.size[2] / 2 + 0.023]}>
        <boxGeometry args={[0.1, 0.035, 0.008]} />
        <meshPhysicalMaterial color={TONES.green} roughness={0.25} clearcoat={1} />
      </mesh>
      <Label
        text="COMPLETED"
        position={[TRAY.pos[0] - TRAY.size[0] / 2 + 0.6, TOP + 0.09, TRAY.pos[2] + TRAY.size[2] / 2 + 0.024]}
        width={0.72}
        height={0.08}
        size={0.6}
        align="left"
      />
      <Label
        text="MIN-HEAP · EARLIEST DEADLINE FIRST"
        position={[BOARD.pos[0], BOARD.pos[1] - BOARD.size[1] / 2 + 0.24, boardFront + 0.025]}
        width={2.1}
        height={0.09}
        size={0.62}
      />
      <Label
        text="LOCK"
        position={[GATE[0], TOP + 0.55, GATE[2] - 0.12 + 0.171]}
        width={0.3}
        height={0.08}
        size={0.62}
      />
      <Label
        text="INTAKE"
        position={[CHUTE_TOP[0] - 0.24, CHUTE_TOP[1] + 0.12, CHUTE_TOP[2] - 0.05 + 0.311]}
        width={0.6}
        height={0.1}
        size={0.6}
      />
    </group>
  );
}
