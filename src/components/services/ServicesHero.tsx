"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TextLink } from "@/components/ui/Action";
import { Bowl } from "@/components/brand/Brand";
import { photos } from "@/lib/photos";
import { serviceDetails, services } from "@/lib/site";
import { goTo } from "@/lib/scroll";
import { gsap, markMotionReady, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/** Clip rectangle for slice `i` of four, with an optional gap either side. */
const slice = (i: number, top: number, gap: number) =>
  `inset(${top}% ${100 - (i + 1) * 25 + gap}% 0% ${i * 25 + gap}%)`;

/**
 * Services hero. One photograph is shown as four slices, one per
 * discipline. They rise separately, then close up into a single image:
 * the page's argument in one gesture. The index below is aligned to the
 * slices and highlights its own part of the picture.
 */
export function ServicesHero() {
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);
      const header = document.querySelectorAll("[data-intro='header']");

      mm.add(MQ.motion, () => {
        const title = q("[data-hero-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "hero-line" });
        const slices = q("[data-slice]");
        const rest = q("[data-hero-rest]");
        const items = q("[data-index-item]");

        const tl = gsap.timeline({ defaults: { ease: "brand" } });
        tl.set([title, ...rest, ...header, ...items, q("[data-panorama]")], { visibility: "visible" })
          .from(header, { autoAlpha: 0, y: -8, duration: 0.9, stagger: 0.06 }, 0.1)
          .from(split.lines, { yPercent: 104, duration: 1.25, stagger: 0.1 }, 0.1)
          .from(rest, { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.08 }, 0.45);

        slices.forEach((el, i) => {
          tl.fromTo(el, { clipPath: slice(i, 100, 0.45) }, { clipPath: slice(i, 0, 0.45), duration: 1.25 }, 0.35 + i * 0.1);
        });
        tl.fromTo(q("[data-panorama-inner]"), { scale: 1.12 }, { scale: 1, duration: 2.4 }, 0.35);
        slices.forEach((el, i) => {
          tl.to(el, { clipPath: slice(i, 0, 0), duration: 0.9, ease: "swift" }, 1.75);
        });
        tl.fromTo(q("[data-pan-base]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 2.64);
        tl.from(items, { clipPath: "inset(0% 100% 0% 0%)", duration: 1.1, stagger: 0.07, ease: "swift" }, 1.55);
        markMotionReady();

        // After the entrance, the picture drifts slightly slower than the page.
        gsap.fromTo(
          q("[data-panorama-inner]"),
          { yPercent: 0 },
          {
            yPercent: 6,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: q("[data-panorama]")[0], start: "top 30%", end: "bottom top", scrub: true },
          },
        );

        return () => split.revert();
      });

      mm.add(MQ.reduce, () => {
        gsap.set([...header, ...q("[data-intro]")], { visibility: "visible" });
        markMotionReady();
      });

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} aria-labelledby="services-hero-title" className="relative overflow-clip">
      <div className="wrap grid-12 gap-y-8 pt-[calc(var(--header-h)+clamp(2.5rem,7vh,5.5rem))]">
        <h1
          id="services-hero-title"
          data-hero-title
          data-intro
          className="type-display col-span-12 md:col-span-9 lg:col-[1/span_7]"
        >
          Marketing, connected.
        </h1>
        <div className="col-span-12 md:col-span-9 lg:col-[8/span_5] lg:self-end lg:pb-3 xl:col-[9/span_4]">
          <p data-hero-rest data-intro className="type-lead text-ink">
            From understanding your market to reaching the right audiences, Biamont brings strategy, digital
            marketing, advertising and public relations together in one coordinated approach.
          </p>
          <div data-hero-rest data-intro className="mt-7">
            <TextLink
              href="#marketing-strategy"
              onClick={(e) => {
                e.preventDefault();
                goTo("#marketing-strategy");
              }}
            >
              Explore the four disciplines
            </TextLink>
          </div>
        </div>
      </div>

      <div className="wrap mt-12 md:mt-16">
        <div
          data-panorama
          data-intro
          className="relative -mx-[var(--gutter)] aspect-[4/3] overflow-hidden bg-paper sm:aspect-[16/9] md:mx-0 lg:aspect-[21/9]"
        >
          <div data-panorama-inner className="absolute -inset-y-[7%] inset-x-0">
            {/* Whole picture underneath, so the joins between slices never show. */}
            <div data-pan-base aria-hidden="true" className="absolute inset-0">
              <Image
                src={photos.servicesHero.src}
                alt=""
                fill
                loading="eager"
                sizes="(min-width: 1440px) 1360px, 100vw"
                className="photo-grade object-cover object-[50%_58%]"
              />
            </div>
            {services.map((s, i) => (
              <div
                key={s.id}
                data-slice
                className="absolute inset-0"
                style={{ clipPath: slice(i, 0, 0) }}
                aria-hidden={i > 0 ? true : undefined}
              >
                <Image
                  src={photos.servicesHero.src}
                  alt={i === 0 ? photos.servicesHero.alt : ""}
                  fill
                  placeholder="blur"
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : undefined}
                  sizes="(min-width: 1440px) 1360px, 100vw"
                  className="photo-grade object-cover object-[50%_58%]"
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 bg-paper transition-opacity duration-700 ease-brand ${
                    focus !== null && focus !== i ? "opacity-45" : "opacity-0"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        <nav aria-label="Disciplines on this page" onPointerLeave={() => setFocus(null)}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-[clamp(16px,2vw,32px)] lg:grid-cols-4 lg:gap-x-0">
            {services.map((s, i) => (
              <li key={s.id} data-index-item data-intro className="lg:pr-[clamp(16px,2vw,32px)]">
                <Link
                  href={`#${s.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(`#${s.slug}`);
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(i)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(null)}
                  className="group/idx relative flex h-full flex-col gap-2 border-b border-line py-5 sm:border-b-0 sm:border-t sm:py-6 lg:pt-7"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 hidden h-px origin-left scale-x-0 bg-ink transition-transform duration-700 ease-brand group-hover/idx:scale-x-100 group-focus-visible/idx:scale-x-100 sm:block"
                  />
                  <span className="flex items-center justify-between gap-4 text-[1.1875rem] font-medium leading-tight tracking-[-0.018em] md:text-[1.3125rem]">
                    {s.title}
                    <Bowl className="h-3 w-[6px] shrink-0 -translate-x-1 text-ink opacity-0 transition-[opacity,transform] duration-500 ease-brand group-hover/idx:translate-x-0 group-hover/idx:opacity-100 group-focus-visible/idx:translate-x-0 group-focus-visible/idx:opacity-100" />
                  </span>
                  <span className="type-small max-w-[19rem] text-graphite">{serviceDetails[s.id].line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
