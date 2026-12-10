"use client";

import { useEffect, useRef, useState } from "react";
import { MARK } from "@/lib/brand-geometry";
import { principles } from "@/lib/site";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/*
 * Canvas geometry (viewBox units). The mark is drawn at scale S with its
 * centre at (CX, CY).
 *   Clarity     scattered strokes gather into the stem.
 *   Connection  the bowls are traced, bridged to the stem and filled.
 *   Purpose     the mark turns a quarter to the left, becoming a rising
 *               profile, and a horizon opens beneath it.
 */
const W = 400;
const H = 440;
const S = 4.2;
const CX = W / 2;
const CY = H / 2;
const MX = CX - (MARK.width * S) / 2;
const MY = CY - (MARK.height * S) / 2;
const HORIZON = CY + (MARK.width * S) / 2;

// Scattered strokes: [x, top, bottom] in viewBox units.
const STROKES: [number, number, number][] = [
  [34, 150, 300],
  [86, 96, 236],
  [132, 200, 380],
  [196, 70, 190],
  [262, 230, 400],
  [318, 120, 280],
  [370, 180, 330],
];

const LABELS = ["idle", ...principles.map((p) => p.id)];

export function Principles() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<SVGSVGElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [active, setActive] = useState(-1);

  // Heading, and the scroll positions that choose the active principle.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = q("[data-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
        return () => split.revert();
      });

      const triggers = q("[data-principle]").map((el, i) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
            else if (i === 0 && self.direction < 0) setActive(-1);
          },
        }),
      );
      return () => {
        triggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  // The canvas: one paused timeline with a label per principle.
  useGSAP(
    () => {
      const q = gsap.utils.selector(canvas);
      const strokes = q("[data-stroke]");
      const t = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });

      gsap.set(strokes, { autoAlpha: 0.38 });
      gsap.set(q("[data-fill]"), { autoAlpha: 0 });
      gsap.set(q("[data-outline]"), { drawSVG: "0%", autoAlpha: 1 });
      gsap.set(q("[data-bridge]"), { scaleX: 0, autoAlpha: 1, transformOrigin: "0% 50%" });
      gsap.set(q("[data-turn]"), { rotation: 0, svgOrigin: `${CX} ${CY}` });
      gsap.set(q("[data-horizon]"), { drawSVG: "50% 50%" });

      t.addLabel("idle", 0)
        // Clarity
        .to(
          strokes,
          {
            attr: {
              x1: (i: number) => MX + (i + 0.5) * ((10 * S) / STROKES.length),
              x2: (i: number) => MX + (i + 0.5) * ((10 * S) / STROKES.length),
              y1: MY,
              y2: MY + MARK.height * S,
            },
            autoAlpha: 0.9,
            duration: 0.75,
            stagger: 0.03,
          },
          0,
        )
        .to(q("[data-fill='stem']"), { autoAlpha: 1, duration: 0.3 }, 0.7)
        .to(strokes, { autoAlpha: 0, duration: 0.2 }, 0.82)
        .addLabel("clarity", 1)
        // Connection
        .to(q("[data-outline]"), { drawSVG: "100%", duration: 0.55, stagger: 0.1 }, 1)
        .to(q("[data-bridge]"), { scaleX: 1, duration: 0.3, stagger: 0.08 }, 1.35)
        .to(q("[data-fill='upper'], [data-fill='lower']"), { autoAlpha: 1, duration: 0.3, stagger: 0.06 }, 1.6)
        .to(q("[data-outline]"), { autoAlpha: 0, duration: 0.2 }, 1.8)
        .addLabel("connection", 2)
        // Purpose
        .to(q("[data-turn]"), { rotation: -90, svgOrigin: `${CX} ${CY}`, duration: 0.7 }, 2)
        .to(q("[data-bridge]"), { autoAlpha: 0, duration: 0.2 }, 2)
        .to(q("[data-horizon]"), { drawSVG: "0% 100%", duration: 0.5 }, 2.45)
        .addLabel("purpose", 3);

      tl.current = t;
      return () => {
        t.kill();
        tl.current = null;
      };
    },
    { scope: canvas },
  );

  // Move the canvas to the active principle's state.
  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    const label = LABELS[active + 1];
    const reduce = window.matchMedia(MQ.reduce).matches;
    const distance = Math.abs(t.labels[label] - t.time());
    if (reduce || distance === 0) {
      t.pause(t.labels[label]);
      return;
    }
    const tween = t.tweenTo(label, { duration: Math.min(1.6, 0.35 + distance * 0.75), ease: "power1.inOut" });
    return () => {
      tween.kill();
    };
  }, [active]);

  return (
    <section
      id="principles"
      ref={root}
      data-header-theme="dark"
      aria-labelledby="principles-title"
      className="section-y relative bg-night text-on-night"
    >
      <div className="wrap grid-12 gap-y-8">
        <h2 id="principles-title" data-title className="type-h2 col-span-12 md:col-span-9 lg:col-[1/span_7]">
          What guides us.
        </h2>
        <p className="type-lead col-span-12 text-on-night-muted md:col-span-9 lg:col-[8/span_5] lg:self-end">
          Three principles shape how Biamont intends to approach marketing. They are less a method than a set of
          questions worth asking of every piece of work.
        </p>
      </div>

      <div className="wrap mt-10 md:mt-16">
        <div className="relative flex flex-col lg:grid-12">
          <div
            aria-hidden="true"
            className="sticky top-[var(--header-h)] z-10 -mx-[var(--gutter)] h-[36svh] bg-night px-[var(--gutter)] md:h-[40svh] lg:top-[calc(var(--header-h)+6vh)] lg:col-[7/span_6] lg:row-start-1 lg:mx-0 lg:h-[min(72vh,620px)] lg:self-start lg:bg-transparent lg:px-0"
          >
            <svg ref={canvas} viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" fill="none">
              {STROKES.map(([x, y1, y2], i) => (
                <line
                  key={i}
                  data-stroke
                  x1={x}
                  x2={x}
                  y1={y1}
                  y2={y2}
                  strokeWidth={1.25}
                  className="invisible stroke-on-night"
                />
              ))}
              <line
                data-horizon
                x1={24}
                x2={W - 24}
                y1={HORIZON}
                y2={HORIZON}
                strokeWidth={1}
                className="stroke-on-night-muted"
                style={{ strokeDasharray: "0 1" }}
              />
              <g data-turn>
                <g transform={`translate(${MX} ${MY}) scale(${S})`}>
                  <path data-fill="stem" d={MARK.stem} className="fill-on-night" />
                  <path data-fill="upper" d={MARK.upper} className="fill-on-night" />
                  <path data-fill="lower" d={MARK.lower} className="fill-on-night" />
                  <path
                    data-outline
                    d={MARK.upper}
                    strokeWidth={1.25 / S}
                    className="stroke-on-night"
                    style={{ strokeDasharray: "0 1" }}
                  />
                  <path
                    data-outline
                    d={MARK.lower}
                    strokeWidth={1.25 / S}
                    className="stroke-on-night"
                    style={{ strokeDasharray: "0 1" }}
                  />
                  <rect data-bridge x={10} y={12.6} width={6} height={0.8} className="invisible fill-on-night-muted" />
                  <rect data-bridge x={10} y={45.1} width={6} height={0.8} className="invisible fill-on-night-muted" />
                </g>
              </g>
            </svg>
            <p className="type-small pointer-events-none absolute inset-x-0 bottom-3 text-center text-on-night-muted lg:bottom-0">
              {active >= 0 ? principles[active].title : " "}
            </p>
          </div>

          <ol className="relative lg:col-[1/span_5] lg:row-start-1">
            {principles.map((p, i) => (
              <li
                key={p.id}
                data-principle
                className={`flex min-h-[48svh] flex-col justify-center border-t border-night-line py-10 transition-opacity duration-700 ease-brand lg:min-h-[64vh] ${
                  active === -1 || active === i ? "opacity-100" : "opacity-35"
                }`}
              >
                <h3 className="text-[clamp(2.4rem,1.4rem+3.6vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.04em] [font-stretch:88%]">
                  {p.title}
                </h3>
                <p className="type-body mt-5 max-w-[26rem] text-on-night-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
