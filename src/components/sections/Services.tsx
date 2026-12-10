"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { serviceHref, services, type ServiceId } from "@/lib/site";
import { TextLink } from "@/components/ui/Action";
import { ServiceFigure, compositions } from "@/components/visuals/ServiceFigure";
import { SERVICE_EVENT } from "@/lib/events";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

export function Services() {
  const root = useRef<HTMLElement>(null);
  const uid = useId();
  const [open, setOpen] = useState<ServiceId | null>("strategy");
  const [preview, setPreview] = useState<ServiceId | null>(null);
  const [lastOpen, setLastOpen] = useState<ServiceId>("strategy");
  const shown: ServiceId = preview ?? open ?? lastOpen;

  const toggle = useCallback((id: ServiceId) => {
    setOpen((current) => (current === id ? null : id));
    setLastOpen(id);
  }, []);

  // Open a service requested elsewhere on the page (e.g. the hero index).
  useEffect(() => {
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<ServiceId>).detail;
      setOpen(id);
      setLastOpen(id);
    };
    window.addEventListener(SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SERVICE_EVENT, onSelect);
  }, []);

  // Height animation for the panels. Collapsed panels are `hidden` so they
  // leave the accessibility tree and tab order.
  const first = useRef(true);
  useEffect(() => {
    const reduce = window.matchMedia(MQ.reduce).matches;
    services.forEach((s) => {
      const panel = document.getElementById(`${uid}-panel-${s.id}`);
      if (!panel) return;
      const isOpen = open === s.id;
      const wasOpen = !panel.hidden;
      if (isOpen === wasOpen && !first.current) return;
      gsap.killTweensOf(panel);
      if (first.current || reduce) {
        panel.hidden = !isOpen;
        gsap.set(panel, { height: isOpen ? "auto" : 0 });
        return;
      }
      if (isOpen) {
        panel.hidden = false;
        gsap.fromTo(panel, { height: 0 }, { height: "auto", duration: 0.85, ease: "swift" });
        gsap.fromTo(
          panel.querySelectorAll("[data-panel-item]"),
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05, delay: 0.2 },
        );
      } else {
        gsap.to(panel, {
          height: 0,
          duration: 0.65,
          ease: "swift",
          onComplete: () => {
            panel.hidden = true;
          },
        });
      }
    });
    first.current = false;
  }, [open, uid]);

  // Section heading and rows enter once, gently.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>("[data-services-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
        gsap.from("[data-service-row]", {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.3,
          stagger: 0.08,
          ease: "swift",
          scrollTrigger: { trigger: "[data-service-list]", start: "top 80%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="services" ref={root} aria-labelledby="services-title" className="section-y relative">
      <div className="wrap grid-12 gap-y-10">
        <h2
          id="services-title"
          data-services-title
          className="type-h2 col-span-12 md:col-span-10 lg:col-[1/span_7]"
        >
          Four disciplines, working as one.
        </h2>
        <p className="type-lead col-span-12 text-graphite md:col-span-8 lg:col-[9/span_4] lg:self-end">
          Most marketing questions cross more than one discipline. We keep strategy, digital, advertising and
          communications in the same conversation.
        </p>
      </div>

      <div className="wrap grid-12 mt-14 gap-y-10 md:mt-20">
        {/* Figure: above the list on small screens, sticky beside it on desktop */}
        <div className="col-span-12 lg:col-[8/span_5] lg:row-start-1">
          <figure className="relative lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <div className="relative aspect-[5/4] bg-[#ececE9] md:aspect-[16/10] lg:aspect-square">
              <div className="absolute inset-[6%]">
                <ServiceFigure active={shown} />
              </div>
            </div>
            <figcaption className="type-small mt-4 flex items-baseline justify-between text-graphite">
              <span aria-live="polite">{compositions[shown].caption}</span>
              <span className="text-mist" aria-hidden="true">
                {services.find((s) => s.id === shown)?.title}
              </span>
            </figcaption>
          </figure>
        </div>

        <ul
          data-service-list
          className="col-span-12 border-t border-line lg:col-[1/span_6] lg:row-start-1"
          onPointerLeave={() => setPreview(null)}
        >
          {services.map((s) => {
            const isOpen = open === s.id;
            return (
              <li key={s.id} data-service-row className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    id={`${uid}-tab-${s.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-panel-${s.id}`}
                    onClick={() => toggle(s.id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(s.id)}
                    onFocus={() => setPreview(s.id)}
                    onBlur={() => setPreview(null)}
                    className="group/row flex w-full items-center justify-between gap-6 py-6 text-left md:py-8"
                  >
                    <span className="type-h3 relative flex items-center transition-transform duration-700 ease-brand group-hover/row:translate-x-3 group-aria-expanded/row:translate-x-3">
                      <svg
                        viewBox="0 0 6 12"
                        aria-hidden="true"
                        className="absolute -left-4 h-[0.42em] w-[0.21em] fill-current opacity-0 transition-opacity duration-500 group-hover/row:opacity-100 group-aria-expanded/row:opacity-100"
                      >
                        <path d="M0 0A6 6 0 0 1 0 12Z" />
                      </svg>
                      {s.title}
                    </span>
                    <span aria-hidden="true" className="relative block h-4 w-4 shrink-0">
                      <span className="absolute left-0 top-1/2 block h-px w-4 bg-current" />
                      <span className="absolute left-0 top-1/2 block h-px w-4 rotate-90 bg-current transition-transform duration-500 ease-brand group-aria-expanded/row:rotate-0" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`${uid}-panel-${s.id}`}
                  role="region"
                  aria-labelledby={`${uid}-tab-${s.id}`}
                  className="overflow-hidden"
                  hidden={s.id !== "strategy"}
                >
                  <div className="grid gap-6 pb-8 md:grid-cols-[1fr_auto] md:gap-12 md:pb-10 lg:grid-cols-1 lg:gap-6 xl:grid-cols-[1fr_auto] xl:gap-12">
                    <div data-panel-item>
                      <p className="type-body max-w-[30rem] text-graphite">{s.summary}</p>
                      <TextLink href={serviceHref(s)} className="type-small mt-5">
                        More on {s.title}
                      </TextLink>
                    </div>
                    <ul data-panel-item className="type-small min-w-[13rem] text-ink">
                      {s.covers.map((c) => (
                        <li key={c} className="flex gap-3 py-1">
                          <span aria-hidden="true" className="mt-[0.7em] block h-px w-3 shrink-0 bg-mist" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
