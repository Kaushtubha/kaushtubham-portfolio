"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Command } from "cmdk";
import { site } from "@/content/site";
import { flagships } from "@/content/projects";

type Item = { label: string; hint?: string; run: () => void; group: string };

export default function Palette() {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const click = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-palette-open]")) setOpen(true);
    };
    window.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, []);

  const go = (hash: string) => {
    setOpen(false);
    if (pathname !== "/") {
      router.push(`/${hash}`);
      return;
    }
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  };
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 1800);
  };

  const items: Item[] = [
    { group: "Go to", label: "Selected work", run: () => go("#work") },
    { group: "Go to", label: "About", run: () => go("#about") },
    { group: "Go to", label: "Experience", run: () => go("#experience") },
    { group: "Go to", label: "Contact", run: () => go("#contact") },
    ...flagships.map((p) => ({
      group: "Case studies",
      label: p.name,
      hint: "Case study",
      run: () => {
        setOpen(false);
        router.push(`/work/${p.slug}`);
      },
    })),
    {
      group: "Actions",
      label: "Copy email",
      hint: site.email,
      run: async () => {
        setOpen(false);
        try {
          await navigator.clipboard.writeText(site.email);
          flash("Email copied");
        } catch {
          window.location.href = `mailto:${site.email}`;
        }
      },
    },
    { group: "Actions", label: "Download résumé", hint: "PDF", run: () => (setOpen(false), window.open(site.resume, "_blank")) },
    { group: "Actions", label: "Open GitHub", run: () => (setOpen(false), window.open(site.github, "_blank")) },
    { group: "Actions", label: "Open LinkedIn", run: () => (setOpen(false), window.open(site.linkedin, "_blank")) },
    {
      group: "Actions",
      label: "Launch demo workload",
      hint: "Replays the 10-job run",
      run: () => {
        setOpen(false);
        const replay = () => window.dispatchEvent(new CustomEvent("queue:replay"));
        if (pathname !== "/") {
          router.push("/");
          setTimeout(replay, 900);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
          setTimeout(replay, 600);
        }
      },
    },
  ];
  const groups = Array.from(new Set(items.map((i) => i.group)));

  return (
    <>
      <Command.Dialog open={open} onOpenChange={setOpen} label="Command menu" className="palette" overlayClassName="palette-overlay">
        <Command.Input placeholder="Type a command or search…" className="palette-input" />
        <Command.List className="palette-list">
          <Command.Empty className="palette-empty">No results.</Command.Empty>
          {groups.map((g) => (
            <Command.Group key={g} heading={g} className="palette-group">
              {items
                .filter((i) => i.group === g)
                .map((i) => (
                  <Command.Item key={i.label} onSelect={i.run} className="palette-item" value={`${i.label} ${i.hint ?? ""}`}>
                    <span>{i.label}</span>
                    {i.hint && <span className="t-mono palette-hint">{i.hint}</span>}
                  </Command.Item>
                ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command.Dialog>
      <div className="palette-toast t-mono" role="status" aria-live="polite" data-on={toast ? "1" : "0"}>
        {toast}
      </div>
    </>
  );
}
