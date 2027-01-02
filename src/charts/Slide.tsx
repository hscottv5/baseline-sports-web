// Details that slide open under a button, and shut again. The calendar and the team's stats use it.
import { type ReactNode, useLayoutEffect, useRef } from "react";

// The details on the page. Usually there is one, but an old one stays until it has slid shut.
export type Panel = {
  id: number;
  /** What it shows, such as the name of a month. */
  item: string;
  /** The one before it in the same place, while it slides out, and the side the new one comes from. */
  leaving?: string;
  from?: "left" | "right";
  /** How tall the details were before that, so that the change in height can be smooth too. */
  height?: number;
};

type SlideProps = {
  panel: Panel;
  /** The title and the contents of an item, or nothing if it isn't there any more. */
  show: (item: string) => { title: string; body: ReactNode } | undefined;
  open: boolean; onShut: () => void; onLeft: () => void;
};

export function Slide({ panel, show, open, onShut, onLeft }: SlideProps) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const { item, from, height } = panel;
  const shown = show(item);
  const leaving = panel.leaving === undefined ? undefined : show(panel.leaving);

  useLayoutEffect(() => {
    if (height === undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current?.animate(
      [{ height: `${height}px` }, { height: `${content.current?.offsetHeight ?? height}px` }],
      { duration: 600, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" });
  }, [item, height]);

  if (!shown) return null;
  return (
    <div ref={box} className={open ? "slide open" : "slide"} inert={!open}
      role="region" aria-label={`${shown.title} in detail`}
      onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === "grid-template-rows" && !open) onShut(); }}>
      <div>
        {leaving && (
          <div key={panel.leaving} className={`month-details to-${from === "right" ? "left" : "right"}`} inert
            onAnimationEnd={(event) => { if (event.target === event.currentTarget) onLeft(); }}>
            {leaving.body}
          </div>
        )}
        <div key={item} ref={content} className={`month-details${from ? ` from-${from}` : ""}`}>
          {shown.body}
        </div>
      </div>
    </div>
  );
}
