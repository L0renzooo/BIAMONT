"use client";

import { useRef } from "react";
import { ApproachField, type ApproachFieldHandle } from "@/components/visuals/ApproachField";
import { approach } from "@/lib/site";
import { gsap, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Maps scroll progress through the steps (0–1) onto the field (0–2),
 * with short plateaus so each state can be read at rest.
 */
const toField = (r: number) => {
  const stops: [number, number][] = [
    [0, 0],
    [0.12, 0],
    [0.4, 1],
    [0.56, 1],
    [0.84, 2],
    [1, 2],
  ];
  for (let i = 1; i < stops.length; i++) {
    const [r1, f1] = stops[i];
    const [r0, f0] = stops[i - 1];
    if (r <= r1) return f0 + ((r - r0) / (r1 - r0 || 1)) * (f1 - f0);
  }
  return 2;
};

export function Approach() {
  const root = useRef<HTMLElement>(null);
  const field = useRef<ApproachFieldHandle>(null);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]", root.current);
      const setActive = (index: number) =>
        steps.forEach((s, i) => (s.dataset.active = i === index ? "true" : "false"));
      setActive(0);

      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>("[data-approach-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });

        const st = ScrollTrigger.create({
          trigger: "[data-steps]",
          start: "top 60%",
          end: "bottom 70%",
          scrub: 0.9,
          onUpdate: (self) => {
            const f = toField(self.progress);
            field.current?.setProgress(f);
            setActive(f < 0.5 ? 0 : f < 1.5 ? 1 : 2);
          },
        });
        gsap.fromTo(
          "[data-progress-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-steps]", start: "top 60%", end: "bottom 70%", scrub: 0.9 },
          },
        );
        return () => {
          split.revert();
          st.kill();
        };
      });

      // Reduced motion: switch states per step without interpolation.
      mm.add(MQ.reduce, () => {
        const triggers = steps.map((step, i) =>
          ScrollTrigger.create({
            trigger: step,
            start: "top 60%",
            end: "bottom 60%",
            onToggle: (self) => {
              if (!self.isActive) return;
              field.current?.setProgress(i);
              setActive(i);
            },
          }),
        );
        return () => triggers.forEach((t) => t.kill());
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="approach"
      ref={root}
      data-header-theme="dark"
      aria-labelledby="approach-title"
      className="relative bg-night text-on-night"
    >
      <div className="wrap grid-12 gap-y-8 pt-[var(--section-y)]">
        <h2
          id="approach-title"
          data-approach-title
          className="type-h2 col-span-12 md:col-span-9 lg:col-[1/span_7]"
        >
          From insight to impact.
        </h2>
        <p className="type-lead col-span-12 text-on-night-muted md:col-span-8 lg:col-[9/span_4] lg:self-end">
          A simple sequence that holds for any brief: a launch, a change of position or an ongoing programme.
        </p>
      </div>

      <div className="wrap grid-12 relative pb-[calc(var(--section-y)*0.6)]">
        {/* Visual: sticky beside the steps on desktop, pinned above them on mobile */}
        <div className="sticky top-0 z-10 col-span-12 self-start h-[50svh] bg-night lg:top-0 lg:col-[6/span_7] lg:row-start-1 lg:h-[100svh] lg:bg-transparent">
          <ApproachField ref={field} className="block h-full w-full" />
        </div>

        <ol data-steps className="relative col-span-12 lg:col-[1/span_5] lg:row-start-1 lg:py-[20svh]">
          <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 hidden w-px bg-night-line lg:block">
            <span data-progress-fill className="block h-full w-full origin-top scale-y-0 bg-on-night" />
          </span>
          {approach.map((step, i) => (
            <li
              key={step.title}
              data-step
              data-active={i === 0 ? "true" : "false"}
              className="approach-step flex min-h-[58svh] flex-col justify-center pb-[4svh] lg:min-h-[64svh] lg:pb-0 lg:pl-12"
            >
              <span className="type-small block text-on-night-muted tabular-nums" aria-hidden="true">
                {i + 1}/{approach.length}
              </span>
              <h3 className="type-h2 mt-3">{step.title}</h3>
              <p className="type-lead mt-5 max-w-[26rem] text-on-night-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
