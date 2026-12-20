import * as THREE from "three";
import { R, T } from "./layout";

/** A thick disc with filleted edges and a shallow dished face, lathed so silhouettes stay smooth. Axis = Y. */
export function tokenGeometry(radius = R, thickness = T) {
  const h = thickness / 2;
  const f = 0.045; // edge fillet radius
  const dish = 0.014;
  const pts: THREE.Vector2[] = [];
  // Top face: from centre outward, a shallow dish, then a raised rim.
  pts.push(new THREE.Vector2(0, h - dish));
  pts.push(new THREE.Vector2(radius * 0.5, h - dish));
  pts.push(new THREE.Vector2(radius * 0.58, h - dish * 0.4));
  pts.push(new THREE.Vector2(radius * 0.63, h));
  pts.push(new THREE.Vector2(radius - f, h));
  // Fillet around the edge (top → side → bottom).
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - f + Math.sin(a) * f, h - f + Math.cos(a) * f));
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - f + Math.cos(a) * f, -h + f - Math.sin(a) * f));
  }
  pts.push(new THREE.Vector2(radius * 0.63, -h));
  pts.push(new THREE.Vector2(radius * 0.58, -h + dish * 0.4));
  pts.push(new THREE.Vector2(radius * 0.5, -h + dish));
  pts.push(new THREE.Vector2(0, -h + dish));
  const g = new THREE.LatheGeometry(pts, 96);
  g.computeVertexNormals();
  return g;
}

/** Glass bell for a worker bay: a dome on a short skirt. Axis = Y, base at y=0. */
export function domeGeometry(radius = 0.47, skirt = 0.28) {
  const pts: THREE.Vector2[] = [];
  const lip = 0.02;
  pts.push(new THREE.Vector2(radius + lip, 0));
  pts.push(new THREE.Vector2(radius + lip, 0.03));
  pts.push(new THREE.Vector2(radius, 0.04));
  pts.push(new THREE.Vector2(radius, skirt));
  const steps = 28;
  for (let i = 1; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.cos(a) * radius, skirt + Math.sin(a) * radius * 0.92));
  }
  const g = new THREE.LatheGeometry(pts, 72);
  g.computeVertexNormals();
  return g;
}

/** A shallow tray with rounded inner corners: outer rounded box minus an inner pocket, built as an extruded shape. */
export function trayGeometry(w: number, d: number, h: number, wall = 0.07, radius = 0.12) {
  const rr = (s: THREE.Shape | THREE.Path, x: number, y: number, ww: number, hh: number, r: number) => {
    s.moveTo(x + r, y);
    s.lineTo(x + ww - r, y);
    s.quadraticCurveTo(x + ww, y, x + ww, y + r);
    s.lineTo(x + ww, y + hh - r);
    s.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh);
    s.lineTo(x + r, y + hh);
    s.quadraticCurveTo(x, y + hh, x, y + hh - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
  };
  const outer = new THREE.Shape();
  rr(outer, -w / 2, -d / 2, w, d, radius);
  const hole = new THREE.Path();
  rr(hole, -w / 2 + wall, -d / 2 + wall, w - wall * 2, d - wall * 2, Math.max(0.02, radius - wall));
  outer.holes.push(hole);
  const rim = new THREE.ExtrudeGeometry(outer, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 5,
    curveSegments: 18,
  });
  rim.rotateX(-Math.PI / 2);
  return rim;
}
