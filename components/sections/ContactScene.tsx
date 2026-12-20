"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SHOTS } from "@/components/scene/shots";

const QueueScene = dynamic(() => import("@/components/scene/QueueScene"), { ssr: false });

/** A short look at the completed tray filling with green tokens. Mounted only on capable desktops, when in view. */
export default function ContactScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const time = useRef(13);

  useEffect(() => {
    if (document.documentElement.dataset.tier !== "high") return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setMount(true);
        setActive(e.isIntersecting && !document.hidden);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="contact-scene" ref={ref} aria-hidden>
      {mount && (
        <div className="contact-frame" style={{ opacity: ready ? 1 : 0 }}>
          <QueueScene time={time} shot={SHOTS.contact} quality="medium" near={false} active={active} speed={1.1} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
