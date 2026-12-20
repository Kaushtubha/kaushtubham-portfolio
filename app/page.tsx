import Hero from "@/components/sections/Hero";
import Callouts from "@/components/sections/Callouts";
import Positioning from "@/components/sections/Positioning";
import FlagshipPanel from "@/components/sections/FlagshipPanel";
import MoreWork from "@/components/sections/MoreWork";
import Experience from "@/components/sections/Experience";
import Achievements from "@/components/sections/Achievements";
import Contact from "@/components/sections/Contact";
import { flagships } from "@/content/projects";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Callouts />
      {flagships.map((p, i) => (
        <FlagshipPanel key={p.slug} p={p} index={i} total={flagships.length} />
      ))}
      <Positioning />
      <MoreWork />
      <Experience />
      <Achievements />
      <Contact />
    </main>
  );
}
