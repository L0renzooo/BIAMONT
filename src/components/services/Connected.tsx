"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { serviceDetails, services } from "@/lib/site";
import { MARK } from "@/lib/brand-geometry";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

type Geometry = {
  w: number;
  h: number;
  starts: { x: number; y: number }[];
  paths: string[];
  trunk: string;
  base: { x: number; y: number; w: number; h: number };
  small: string;
  large: string;
};

/**
 * Builds the diagram in pixel space. Four lines leave the four
 * disciplines and meet in one line; that line becomes the base of the
 * Biamont mark turned a quarter to the left, so the two bowls of the B
 * rise as the two peaks of the profile.
 */
function build(w: number, h: number, startYs: number[]): Geometry {
  const pad = Math.max(8, w * 0.015);
  const s = Math.min((w * 0.36) / MARK.height, (h * 0.5) / 34);
  const x0 = w - pad - MARK.height * s;
  const yb = h / 2 + 17 * s;
  const ym = yb - 5 * s;
  const mx = Math.max(w * 0.4, x0 - w * 0.1);
  const starts = startYs.map((y) => ({ x: 4, y }));
  const paths = starts.map(
    (p) => `M${p.x} ${p.y}C${w * 0.2} ${p.y} ${mx - w * 0.16} ${ym} ${mx} ${ym}`,
  );
  const dome = (from: number, r: number) =>
    `M${x0 + from * s} ${yb - 16 * s}A${r * s} ${r * s} 0 0 1 ${x0 + (from + 2 * r) * s} ${yb - 16 * s}Z`;
  return {
    w,
    h,
    starts,
    paths,
    trunk: `M${mx} ${ym}L${x0 + 0.5} ${ym}`,
    base: { x: x0, y: yb - 10 * s, w: MARK.height * s, h: 10 * s },
    small: dome(0, 13),
    large: dome(27.5, 18),
  };
}

export function Connected() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hover ?? pinned;

  // Measure: on wide screens the lines start level with each discipline
  // in the list; on narrow screens they start evenly down the left edge.
  const measure = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const wide = window.matchMedia(MQ.desktop).matches;
    const ys = services.map((_, i) => {
      const row = rows.current[i];
      if (wide && row) {
        const r = row.getBoundingClientRect();
        return Math.min(box.height - 6, Math.max(6, r.top + r.height / 2 - box.top));
      }
      return box.height * (0.18 + i * 0.21);
    });
    setGeo(build(Math.round(box.width), Math.round(box.height), ys));
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (stage.current) ro.observe(stage.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  // Heading reveal (once).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>("[data-connected-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Diagram choreography, rebuilt whenever the geometry changes.
  useGSAP(
    () => {
      if (!geo) return;
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(stage);

      mm.add(MQ.motion, () => {
        const lines = q("[data-line]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: stage.current, start: "top 85%", end: "bottom 80%", scrub: 0.9 },
        });
        tl.from(q("[data-start]"), { scale: 0, transformOrigin: "50% 50%", stagger: 0.05, duration: 0.15 }, 0)
          .fromTo(lines, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.45, stagger: 0.07 }, 0.05)
          .fromTo(q("[data-trunk]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.14 }, 0.7)
          .from(q("[data-base]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.2 }, 0.8)
          .from(q("[data-dome='small']"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.16, ease: "power2.out" }, 0.94)
          .from(q("[data-dome='large']"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.2, ease: "power2.out" }, 1.02)
          .fromTo(q("[data-pulses]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 1.12);

        // Pulses: small points that travel each line into the trunk, as a
        // reminder that the work keeps flowing in one direction.
        const trunk = stage.current!.querySelector<SVGPathElement>("[data-trunk]")!;
        const trunkLen = trunk.getTotalLength();
        const paths = Array.from(stage.current!.querySelectorAll<SVGPathElement>("[data-line]"));
        const loops = Array.from(stage.current!.querySelectorAll<SVGCircleElement>("[data-pulse]")).map((dot, i) => {
          const path = paths[i];
          const len = path.getTotalLength();
          const state = { t: 0 };
          return gsap.to(state, {
            t: 1,
            duration: 3.4,
            ease: "none",
            repeat: -1,
            repeatDelay: 0.6 + i * 0.35,
            delay: i * 0.5,
            paused: true,
            onUpdate: () => {
              const d = state.t * (len + trunkLen);
              const p = d <= len ? path.getPointAtLength(d) : trunk.getPointAtLength(d - len);
              dot.setAttribute("cx", String(p.x));
              dot.setAttribute("cy", String(p.y));
              dot.style.opacity = String(Math.min(1, state.t * 8, (1 - state.t) * 8));
            },
          });
        });
        const playing = gsap.timeline({
          scrollTrigger: {
            trigger: stage.current,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
          },
        });
        return () => {
          loops.forEach((l) => l.kill());
          playing.scrollTrigger?.kill();
          playing.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: stage, dependencies: [geo], revertOnUpdate: true },
  );

  useEffect(() => {
    if (pinned === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinned]);

  const lineState = (i: number) => (active === null ? "rest" : active === i ? "on" : "off");

  return (
    <section
      ref={root}
      data-header-theme="dark"
      aria-labelledby="connected-title"
      className="relative bg-night text-on-night"
    >
      <div className="wrap grid-12 gap-y-8 pt-[var(--section-y)]">
        <h2
          id="connected-title"
          data-connected-title
          className="type-h2 col-span-12 md:col-span-9 lg:col-[1/span_7]"
        >
          Four disciplines. One direction.
        </h2>
        <p className="type-lead col-span-12 text-on-night-muted md:col-span-9 lg:col-[8/span_5] lg:self-end">
          Marketing challenges rarely sit within a single discipline. Research informs strategy, strategy shapes
          communication, and advertising and digital marketing carry that direction to the right audiences.
        </p>
      </div>

      <div className="wrap grid-12 mt-14 gap-y-10 pb-[var(--section-y)] md:mt-20">
        <ul
          className="col-span-12 border-b border-night-line lg:col-[1/span_4] lg:self-center"
          onPointerLeave={() => setHover(null)}
        >
          {services.map((s, i) => {
            const state = lineState(i);
            return (
              <li
                key={s.id}
                ref={(el) => {
                  rows.current[i] = el;
                }}
                className="border-t border-night-line"
              >
                <button
                  type="button"
                  aria-pressed={pinned === i}
                  onClick={() => setPinned((p) => (p === i ? null : i))}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className={`group/row block w-full py-5 text-left transition-opacity duration-500 ease-brand md:py-6 ${
                    state === "off" ? "opacity-45" : "opacity-100"
                  }`}
                >
                  <span className="flex items-center justify-between gap-4 text-[1.1875rem] font-medium leading-tight tracking-[-0.018em] md:text-[1.3125rem]">
                    {s.title}
                    <span
                      aria-hidden="true"
                      className={`block h-2 w-2 shrink-0 rounded-full border transition-colors duration-500 ${
                        state === "on" ? "border-on-night bg-on-night" : "border-on-night-muted bg-transparent"
                      }`}
                    />
                  </span>
                  <span className="type-small mt-2 block max-w-[24rem] text-on-night-muted">
                    {serviceDetails[s.id].role}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <figure className="col-span-12 lg:col-[5/span_8]">
          <div
            ref={stage}
            className="relative h-[clamp(240px,62vw,400px)] lg:h-[30rem]"
            aria-hidden="true"
          >
            {geo ? (
              <svg
                viewBox={`0 0 ${geo.w} ${geo.h}`}
                width={geo.w}
                height={geo.h}
                className="absolute inset-0 block h-full w-full overflow-visible"
                fill="none"
              >
                {geo.paths.map((d, i) => {
                  const state = lineState(i);
                  return (
                    <path
                      key={i}
                      data-line
                      d={d}
                      strokeWidth={state === "on" ? 1.6 : 1}
                      className={`transition-[stroke,opacity,stroke-width] duration-500 ${
                        state === "on"
                          ? "stroke-on-night opacity-100"
                          : state === "off"
                            ? "stroke-on-night-muted opacity-25"
                            : "stroke-on-night-muted opacity-90"
                      }`}
                    />
                  );
                })}
                <path data-trunk d={geo.trunk} strokeWidth={1.6} className="stroke-on-night" />
                {geo.starts.map((p, i) => (
                  <circle
                    key={i}
                    data-start
                    cx={p.x}
                    cy={p.y}
                    r={4}
                    strokeWidth={1}
                    className={`transition-[fill,stroke] duration-500 ${
                      lineState(i) === "on" ? "fill-on-night stroke-on-night" : "fill-night stroke-on-night-muted"
                    }`}
                  />
                ))}
                <g className="fill-on-night">
                  <rect data-base x={geo.base.x} y={geo.base.y} width={geo.base.w} height={geo.base.h} />
                  <path data-dome="small" d={geo.small} />
                  <path data-dome="large" d={geo.large} />
                </g>
                <g data-pulses className="fill-on-night">
                  {geo.paths.map((_, i) => (
                    <circle
                      key={i}
                      data-pulse
                      r={2.5}
                      cx={-10}
                      cy={-10}
                      className={`transition-[visibility] ${active !== null && active !== i ? "invisible" : ""}`}
                    />
                  ))}
                </g>
              </svg>
            ) : null}
          </div>
          <figcaption className="type-small mt-6 max-w-[30rem] text-on-night-muted lg:ml-auto lg:text-right">
            When the four share one direction, each makes the others more effective.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
