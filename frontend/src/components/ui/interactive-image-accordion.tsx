import { useState, type ReactNode } from "react";

// Interactive image accordion (adapted from 21st.dev "interactive-image-accordion"):
// same hover-to-expand panels and rotated captions, made data-driven, keyboard and
// touch operable, and responsive.

export interface AccordionPanel {
  id: string | number;
  title: string;
  imageUrl: string;
  /** Optional link the active panel's caption points to. */
  href?: string;
}

const FALLBACK =
  "https://cdn.21st.dev/assets/mirror/20/202ffce6b7b0033fa5516a872cec215e4edbb8d25bc98a77988cfb950fffdb9e.svg";

const AccordionItem = ({
  item,
  isActive,
  onActivate,
}: {
  item: AccordionPanel;
  isActive: boolean;
  onActivate: () => void;
}) => (
  <button
    type="button"
    aria-expanded={isActive}
    aria-label={item.title}
    onMouseEnter={onActivate}
    onFocus={onActivate}
    onClick={onActivate}
    className={`relative min-h-0 w-full min-w-0 overflow-hidden rounded-2xl text-left transition-[flex-grow,flex-basis] duration-700 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--indigo))] md:h-[450px] md:w-auto ${
      isActive ? "flex-[1_1_0%]" : "flex-[0_0_52px] md:flex-[0_0_60px]"
    }`}
  >
    <img
      src={item.imageUrl}
      alt=""
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover"
      onError={(e) => {
        const img = e.currentTarget;
        img.onerror = null;
        img.src = FALLBACK;
      }}
    />
    <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
    <span
      className={`absolute text-base font-semibold text-white transition-all duration-300 ease-in-out md:whitespace-nowrap md:text-lg ${
        isActive
          ? "bottom-5 left-5 right-5 md:bottom-6 md:left-1/2 md:right-auto md:-translate-x-1/2 md:rotate-0"
          : // phones: horizontal row label; md+: rotated strip label
            "left-5 top-1/2 -translate-y-1/2 whitespace-nowrap md:bottom-24 md:left-1/2 md:top-auto md:w-auto md:-translate-x-1/2 md:translate-y-0 md:rotate-90 md:text-left"
      }`}
    >
      {item.title}
    </span>
  </button>
);

export interface LandingAccordionItemProps {
  items: AccordionPanel[];
  /** Panel open on first render. */
  initialIndex?: number;
  /** Left column content; receives the active panel so copy can follow it. */
  children?: (active: AccordionPanel, index: number) => ReactNode;
}

export function LandingAccordionItem({ items, initialIndex = 0, children }: LandingAccordionItemProps) {
  const [activeIndex, setActiveIndex] = useState(Math.min(initialIndex, items.length - 1));

  return (
    <div className="flex flex-col items-center justify-between gap-10 md:flex-row md:gap-12">
      <div className="w-full md:w-1/2">{children?.(items[activeIndex], activeIndex)}</div>
      <div className="w-full md:w-1/2">
        <div className="flex h-[480px] w-full flex-col gap-2 p-1 md:h-auto md:flex-row md:items-center md:gap-4" role="group" aria-label="Services">
          {items.map((item, index) => (
            <AccordionItem key={item.id} item={item} isActive={index === activeIndex} onActivate={() => setActiveIndex(index)} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default LandingAccordionItem;
