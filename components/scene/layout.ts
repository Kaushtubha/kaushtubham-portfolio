// World-space layout of the machine. Units are roughly metres; the plinth is ~8.4 wide.
export type V3 = [number, number, number];

export const R = 0.3; // token radius
export const T = 0.13; // token thickness

export const PLINTH = { size: [8.6, 0.34, 3.9] as V3, pos: [0.2, 0.17, 0.15] as V3 };
export const TOP = PLINTH.size[1]; // plinth top surface

export const BOARD = { size: [2.75, 2.5, 0.32] as V3, pos: [-1.85, TOP + 1.25, -0.62] as V3 };
const TOKEN_Z = BOARD.pos[2] + BOARD.size[2] / 2 + T / 2 + 0.07;

// Binary-tree cradles: index 0 is the root, children of i are 2i+1 and 2i+2.
const lx = BOARD.pos[0];
export const CRADLES: V3[] = [
  [lx, 2.48, TOKEN_Z],
  [lx - 0.64, 1.8, TOKEN_Z],
  [lx + 0.64, 1.8, TOKEN_Z],
  [lx - 0.99, 1.12, TOKEN_Z],
  [lx - 0.33, 1.12, TOKEN_Z],
  [lx + 0.33, 1.12, TOKEN_Z],
  [lx + 0.99, 1.12, TOKEN_Z],
];

export const CHUTE_TOP: V3 = [-3.95, 3.42, TOKEN_Z];
export const CHUTE_END: V3 = [-3.38, 2.62, TOKEN_Z];

export const GATE: V3 = [-0.18, 2.48, TOKEN_Z];

export const PEDESTAL = { size: [0.92, 0.58, 0.92] as V3 };
const BAY_Z = -0.2;
export const BAY_X = [1.05, 2.25, 3.45];
export const BAY_TOP = TOP + PEDESTAL.size[1];
export const BAYS: V3[] = BAY_X.map((x) => [x, BAY_TOP + 0.06 + R, BAY_Z]);
export const BAY_Z_POS = BAY_Z;

export const TRAY = { size: [3.3, 0.12, 1.2] as V3, pos: [2.25, TOP + 0.06, 1.35] as V3 };
export const TRAY_SLOTS: V3[] = Array.from({ length: 10 }, (_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  return [TRAY.pos[0] - 1.28 + col * 0.64, TOP + 0.12 + T / 2 + 0.005 + row * 0.0, TRAY.pos[2] - 0.27 + row * 0.56];
});

export const DLQ = { size: [1.15, 0.12, 1.2] as V3, pos: [-1.85, TOP + 0.06, 1.35] as V3 };
export const DLQ_SLOT: V3 = [DLQ.pos[0], TOP + 0.12 + T / 2 + 0.005, DLQ.pos[2]];

export const CAMERA_TARGET: V3 = [0.15, 1.45, 0.15];
