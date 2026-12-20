"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Palette = dynamic(() => import("./Palette"), { ssr: false });

/** Loads the command menu code only when someone reaches for it (⌘K, Ctrl+K or the menu button). */
export default function PaletteLoader() {
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const open = () => {
      setLoad(true);
      // Re-dispatch once the palette is listening, so the first ⌘K still opens it.
      setTimeout(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true })), 250);
    };
    const key = (e: KeyboardEvent) => {
      if (!load && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    };
    const click = (e: MouseEvent) => {
      if (!load && (e.target as HTMLElement).closest("[data-palette-open]")) open();
    };
    window.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, [load]);
  return load ? <Palette /> : null;
}
