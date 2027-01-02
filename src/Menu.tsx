// The menu. Half a basketball sits under the current view, and bounces over when another is picked.
import { useLayoutEffect, useRef } from "react";
import { VIEWS } from "./useView";

type View = keyof typeof VIEWS;

// Each bounce: how high it goes, in balls, and the part of the time it takes. A lower bounce is
// shorter, as it is for a real ball.
const BOUNCES = [{ height: 0.8, time: 0.46 }, { height: 0.42, time: 0.33 }, { height: 0.15, time: 0.21 }];
// It is above its tab after the second bounce, so the last one is on the spot.
const THERE = 0.79;
const RISE = "cubic-bezier(0.33, 0.67, 0.67, 1)";
const FALL = "cubic-bezier(0.33, 0, 0.67, 0.33)";
const LENGTH = 900;

/** Bounces the ball from where the last one is, in pixels from its own place, to that place. */
function bounce(ball: HTMLElement, x: number, y: number) {
  const size = ball.offsetWidth;
  const steps: Keyframe[] = [{ offset: 0, translate: `0 ${y}px`, easing: RISE }];
  let time = 0;
  for (const { height, time: part } of BOUNCES) {
    steps.push({ offset: time + part / 2, translate: `0 ${-height * size}px`, scale: "1", easing: FALL });
    time += part;
    // It flattens a little each time it lands, and the last landing is where it rests.
    const last = time > 0.99;
    steps.push({ offset: last ? 1 : time, translate: "0 0", scale: last ? "1" : "1.12 0.88", easing: RISE });
  }
  ball.animate(steps, LENGTH);
  ball.parentElement!.animate([{ translate: `${x}px 0` }, { offset: THERE, translate: "0 0" }, { translate: "0 0" }], LENGTH);
  // One whole turn, in the direction it travels, ends with the seams upright.
  ball.firstElementChild!.animate([{ rotate: `${x < 0 ? -360 : 360}deg` }, { rotate: "0deg" }], { duration: LENGTH, easing: "ease-out" });
}

export function Menu({ view }: { view: View }) {
  const nav = useRef<HTMLElement>(null);
  const last = useRef(view);
  useLayoutEffect(() => {
    if (last.current === view) return;
    const ball = (key: View) => nav.current!.querySelector<HTMLElement>(`[href="#${key}"] .ball-marker`)!;
    const from = ball(last.current);
    const to = ball(view);
    last.current = view;
    // The old ball may still be in the air, so start from where it is now.
    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    nav.current!.getAnimations({ subtree: true }).forEach((animation) => {
      if (!(animation instanceof CSSTransition)) animation.cancel();
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const middle = (box: DOMRect) => box.left + box.width / 2;
    bounce(to, middle(start) - middle(end), Math.min(0, start.bottom - end.bottom));
  }, [view]);

  return (
    <nav aria-label="Views" ref={nav}>
      {(Object.keys(VIEWS) as View[]).map((key) => (
        <a key={key} href={`#${key}`} aria-current={key === view ? "page" : undefined}>
          {VIEWS[key]}
          {/* Every tab has a ball and only the current one shows, so a bounce can start at the last. */}
          <span className="floor" aria-hidden="true">
            <span className="across">
              <span className="ball-marker">
                <svg viewBox="-16 -16 32 32"><path d="M0-16V16M-16 0H16M-11.3-11.3C-4.5-5-4.5 5-11.3 11.3M11.3-11.3C4.5-5 4.5 5 11.3 11.3" /></svg>
              </span>
            </span>
          </span>
        </a>
      ))}
    </nav>
  );
}
