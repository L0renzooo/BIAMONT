"use client";

/**
 * Adapted from React Bits "ScrollReveal" (MIT, DavidHDev/react-bits).
 * Changes for Biamont: fade-only treatment (no blur, no rotation), words
 * ordered by line so a whole line reads before the next begins, a
 * configurable heading level, and a resting colour that is a true tint
 * of ink rather than transparency, so text stays crisp on any background.
 */
import { useMemo, useRef, type ElementType } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Starting strength of each word, 0–1. */
  base?: number;
  /** Stagger between words, as a fraction of the scroll span. */
  stagger?: number;
  start?: string;
  end?: string;
  id?: string;
};

const SPAN = 0.5;

export function ScrollReveal({
  text,
  as: Tag = "h2",
  className,
  base = 0.16,
  stagger = 0.06,
  start = "top 82%",
  end = "bottom 42%",
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = useMemo(() => text.split(/\s+/), [text]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const el = ref.current!;
        const pieces = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
        const order = pieces.map((_, i) => i);
        const last = pieces.map(() => -1);
        const state = { p: 0 };

        // Order by visual line, then position within the line, so a line
        // completes before the next starts.
        const measure = () => {
          let line = -1;
          let top = -Infinity;
          let indexInLine = 0;
          pieces.forEach((piece, i) => {
            if (Math.abs(piece.offsetTop - top) > 2) {
              line += 1;
              top = piece.offsetTop;
              indexInLine = 0;
            }
            order[i] = line * 4 + indexInLine * 0.6;
            indexInLine += 1;
          });
        };

        const total = () => SPAN + Math.max(...order) * stagger;
        const render = () => {
          const at = state.p * total();
          pieces.forEach((piece, i) => {
            const t = Math.min(1, Math.max(0, (at - order[i] * stagger) / SPAN));
            if (t === last[i]) return;
            last[i] = t;
            const eased = t * t * (3 - 2 * t);
            piece.style.setProperty("--reveal", (base + (1 - base) * eased).toFixed(3));
          });
        };

        measure();
        render();
        const tween = gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: { trigger: el, start, end, scrub: 0.6, onRefresh: () => (measure(), last.fill(-1), render()) },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          pieces.forEach((p) => p.style.removeProperty("--reveal"));
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [text] },
  );

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span data-word className="reveal-word">
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
