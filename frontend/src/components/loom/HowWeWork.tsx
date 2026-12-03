// "How we work": React Bits FlexCarousel (liquid lens, rise intro) with one card per step.
import { useEffect, useState } from "react";
import FlexCarousel from "@/components/react-bits/FlexCarousel";

// Same four steps as the About page. Card images are generated from the hero-42 textures.
const items = [
  { src: "/how-we-work/step-01.jpg", alt: "Step 1: Discovery", title: "Discovery", subtitle: "We dive deep into your requirements and business goals." },
  { src: "/how-we-work/step-02.jpg", alt: "Step 2: Planning", title: "Planning", subtitle: "Strategic roadmap and architecture design for your project." },
  { src: "/how-we-work/step-03.jpg", alt: "Step 3: Development", title: "Development", subtitle: "Agile development with regular updates and feedback loops." },
  { src: "/how-we-work/step-04.jpg", alt: "Step 4: Delivery", title: "Delivery", subtitle: "Rigorous testing and seamless deployment of your solution." },
];

export default function HowWeWork() {
  // On phones the cards bend below the built-in caption, so the caption moves under the carousel.
  const [small, setSmall] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setSmall(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return (
    <section aria-labelledby="how-title" className="pb-10 pt-8 lg:pb-14 lg:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="how-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.02]">How we work</h2>
          <p className="max-w-[30rem] text-lg text-[hsl(var(--ink-soft))]">
            Four steps, the same on every project, from the first conversation to launch. Drag, or click a card to focus it.
          </p>
        </div>
      </div>

      <div className="relative mt-6 h-[420px] w-full text-[hsl(var(--ink))] md:h-[560px]">
        <FlexCarousel
          items={items}
          preset="liquid"
          intro="rise"
          cardHeight={0.5}
          gap={12}
          squeeze={0.2}
          focusOnClick
          captions={!small}
          onChange={(i: number) => setActive(i)}
          autoplay
          interval={4}
          captureWheel={false}
        />
      </div>

      {small && (
        <div className="mx-auto mt-2 max-w-sm px-4 text-center" aria-live="polite">
          <p className="tabular text-xs font-medium text-[hsl(var(--ink-soft))]">Step {active + 1} of {items.length}</p>
          <h3 className="mt-1 text-xl font-bold">{items[active]?.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{items[active]?.subtitle}</p>
        </div>
      )}
    </section>
  );
}
