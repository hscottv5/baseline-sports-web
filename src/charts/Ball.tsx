// The top of a page: orange basketball seams that drift slowly past, on the plain background.
import type { CSSProperties, ReactNode } from "react";

// One stretch of seams, 1200 wide. The line across starts and ends at the same height, so that the
// next stretch carries on from it without a visible join.
const SEAMS = "M0 545C220 545 380 480 600 480S980 545 1200 545M610-40C560 220 580 480 660 740M210-40C420 180 440 500 250 740M1010-40C800 200 830 500 1060 740";

/** below is for what goes under the banner, such as details that slide open. The seams stop above it, so
    that they don't stretch. strip has the two colours along the top, for a team. */
export function Ball({ children, below, strip }: { children: ReactNode; below?: ReactNode; strip?: CSSProperties }) {
  return (
    <div className="ball" style={strip}>
      <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Two stretches side by side. When the first has moved out of view, the loop starts again. */}
        <g>
          <path d={SEAMS} />
          <path d={SEAMS} transform="translate(1200)" />
        </g>
      </svg>
      <div className="wide">{children}</div>
      {below && <div className="wide below">{below}</div>}
    </div>
  );
}
