import * as THREE from "three";

// Site colours (sRGB hex). three converts them to linear for lighting.
export const TONES = {
  blue: "#2340FF",
  yellow: "#FFC31A",
  green: "#00B56A",
  pink: "#FF3D6E",
  ink: "#0A0F1F",
  paper: "#F3F5F9",
} as const;

export function ceramic() {
  return new THREE.MeshPhysicalMaterial({
    color: "#FCFCFD",
    roughness: 0.32,
    clearcoat: 0.7,
    clearcoatRoughness: 0.12,
    sheen: 0,
  });
}

export function ceramicWarmShadow() {
  // Slightly darker glaze for inset faces so geometry reads on white.
  return new THREE.MeshPhysicalMaterial({ color: "#E9EDF3", roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 });
}

export function chrome() {
  return new THREE.MeshStandardMaterial({ color: "#F4F6FA", metalness: 1, roughness: 0.22 });
}

export function brushed() {
  return new THREE.MeshStandardMaterial({ color: "#D9DDE5", metalness: 1, roughness: 0.38 });
}

export function lacquer(hex: string) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
}

export function inkEnamel() {
  return new THREE.MeshPhysicalMaterial({ color: TONES.ink, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 });
}
