"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { services, type ServiceId } from "@/lib/site";
import { goTo } from "@/lib/scroll";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * A quiet index that appears once the visitor is inside the four service
 * sections. It sits directly under the site header and moves up when the
 * header hides (see .service-nav-bar in globals.css), marks the service
 * in view and shows progress through the group.
 */
export function ServiceNav() {
  const barRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<ServiceId>("strategy");

  useGSAP(() => {
    const bar = barRef.current!;
    const range = document.querySelector("[data-service-range]");
    if (!range) return;

    const shown = ScrollTrigger.create({
      trigger: range,
      start: "top 20%",
      end: "bottom 35%",
      onToggle: (self) => (bar.dataset.visible = self.isActive ? "true" : "false"),
    });

    const sections = services.map((s) =>
      ScrollTrigger.create({
        trigger: `#${s.slug}`,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => self.isActive && setActive(s.id),
      }),
    );

    const progress = gsap.fromTo(
      "[data-service-progress]",
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: range, start: "top 20%", end: "bottom bottom", scrub: 0.4 },
      },
    );

    return () => {
      shown.kill();
      sections.forEach((t) => t.kill());
      progress.scrollTrigger?.kill();
      progress.kill();
    };
  });

  // The marker glides to the active link; on narrow screens the row
  // scrolls so the active link stays in view.
  const place = useCallback(
    (animate: boolean) => {
      const list = listRef.current;
      const indicator = indicatorRef.current;
      const link = list?.querySelector<HTMLElement>(`[data-service-link="${active}"]`);
      if (!list || !indicator || !link) return;
      const x = link.offsetLeft + link.offsetWidth / 2 - indicator.offsetWidth / 2;
      const reduce = window.matchMedia(MQ.reduce).matches;
      gsap.to(indicator, { x, duration: animate && !reduce ? 0.7 : 0, ease: "brand", overwrite: true });
      const scroller = list.parentElement!;
      if (scroller.scrollWidth > scroller.clientWidth) {
        scroller.scrollTo({ left: link.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
      }
    },
    [active],
  );
  useEffect(() => place(true), [place]);
  useEffect(() => {
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => place(false));
    return () => window.removeEventListener("resize", onResize);
  }, [place]);

  return (
    <div className="pointer-events-none sticky top-0 z-40 h-0">
      <nav
        ref={barRef}
        aria-label="Services"
        data-visible="false"
        className="service-nav-bar pointer-events-auto absolute inset-x-0 top-0"
      >
        <div className="wrap">
          <div className="no-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] md:mx-0 md:px-0">
            <ul ref={listRef} className="relative flex h-12 items-center gap-1 md:gap-2">
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-0 block h-[4px] w-[8px] text-ink"
              >
                <svg viewBox="0 0 8 4" className="block h-full w-full fill-current">
                  <path d="M0 4A4 4 0 0 1 8 4Z" />
                </svg>
              </span>
              {services.map((s) => (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#${s.slug}`}
                    data-service-link={s.id}
                    aria-current={active === s.id ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(`#${s.slug}`);
                    }}
                    className="flex h-10 items-center whitespace-nowrap px-3 text-[0.875rem] tracking-[-0.01em] text-graphite transition-colors duration-300 hover:text-ink aria-[current]:text-ink md:px-4 md:text-[0.9375rem]"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-px bg-line">
          <span data-service-progress className="block h-full w-full origin-left scale-x-0 bg-ink/70" />
        </span>
      </nav>
    </div>
  );
}
