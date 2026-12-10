import type { SVGProps } from "react";
import { LOCKUP, MARK, WORDMARK } from "@/lib/brand-geometry";

type SvgProps = Omit<SVGProps<SVGSVGElement>, "viewBox"> & { title?: string };

/**
 * The Biamont mark: a stem and two unequal half-discs. Upright it reads as a
 * B; turned a quarter to the left it becomes a rising, two-peaked profile.
 * Each part is addressable (data-part) for construction animations.
 */
export function BrandMark({ title, ...props }: SvgProps) {
  return (
    <svg
      viewBox={`0 0 ${MARK.width} ${MARK.height}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path data-part="stem" d={MARK.stem} />
      <path data-part="upper" d={MARK.upper} />
      <path data-part="lower" d={MARK.lower} />
    </svg>
  );
}

export function Wordmark({ title, ...props }: SvgProps) {
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <g transform={WORDMARK.transform}>
        <path d={WORDMARK.d} />
        <path d={WORDMARK.tittle} />
      </g>
    </svg>
  );
}

/** Horizontal lockup: mark + wordmark, sharing a baseline and cap height. */
export function Lockup({ title = "Biamont", ...props }: SvgProps) {
  return (
    <svg viewBox={`0 0 ${LOCKUP.width} ${LOCKUP.height}`} fill="currentColor" role="img" {...props}>
      <title>{title}</title>
      <g data-part="mark">
        <path d={MARK.stem} />
        <path d={MARK.upper} />
        <path d={MARK.lower} />
      </g>
      <g data-part="word" transform={`translate(${LOCKUP.wordX} 0)`}>
        <g transform={WORDMARK.transform}>
          <path d={WORDMARK.d} />
          <path d={WORDMARK.tittle} />
        </g>
      </g>
    </svg>
  );
}

/** Small right-pointing half-disc used in buttons: the mark's bowl as a cue. */
export function Bowl(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 6 12" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M0 0A6 6 0 0 1 0 12Z" />
    </svg>
  );
}
