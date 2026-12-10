"use client";

import { useId, useRef } from "react";
import Image from "next/image";
import { ActionLink, TextLink } from "@/components/ui/Action";
import { MARK } from "@/lib/brand-geometry";
import { photos } from "@/lib/photos";
import { CONTACT_HREF } from "@/lib/site";
import { gsap, markMotionReady, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/*
 * The photograph is first seen through a window cut in the shape of the
 * Biamont mark, which then opens until the window becomes the whole
 * picture: the brand as a way of looking. Geometry is in the frame's
 * bounding-box units (0–1); the frame is always 4:5.
 */
const RATIO = 5 / 4; // frame height / width
const HB = 0.54; // mark height as a share of frame height
const SY = HB / MARK.height;
const SX = SY * RATIO;
const X0 = (1 - MARK.width * SX) / 2;
const Y0 = 0.2;
// Zoom origin: inside the lower bowl, so the bowl is what fills the frame.
const OX = X0 + 26 * SX;
const OY = Y0 + 46 * SY;
// <clipPath> may only contain shapes, and Chrome applies a transform on the
// clipPath itself in page pixels, so each shape carries the whole transform:
// zoom (k) about the origin, then the mark's placement, then its own scale.
const place = (k: number) =>
  `translate(${OX} ${OY}) scale(${k}) translate(${-OX} ${-OY}) translate(${X0} ${Y0}) scale(${SX} ${SY})`;
const bowl = (b: number, k = 1) => `${place(k)} translate(16 0) scale(${b} 1) translate(-16 0)`;

export function AboutHero() {
  const root = useRef<HTMLElement>(null);
  const clipId = `about-window-${useId().replace(/:/g, "")}`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);
      const header = document.querySelectorAll("[data-intro='header']");

      mm.add(MQ.motion, () => {
        const title = q("[data-hero-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "hero-line" });
        const layer = q("[data-window]")[0] as HTMLElement;
        const svg = root.current!;
        const stem = svg.querySelector<SVGRectElement>("[data-window-stem]")!;
        const upper = svg.querySelector<SVGPathElement>("[data-window-upper]")!;
        const lower = svg.querySelector<SVGPathElement>("[data-window-lower]")!;

        // Every part of the window is driven from one state object.
        const s = { stem: 0, upper: 0, lower: 0, k: 1 };
        const draw = () => {
          stem.setAttribute("y", String(MARK.height * (1 - s.stem)));
          stem.setAttribute("height", String(MARK.height * s.stem));
          stem.setAttribute("transform", place(s.k));
          upper.setAttribute("transform", bowl(s.upper, s.k));
          lower.setAttribute("transform", bowl(s.lower, s.k));
        };
        draw();

        const tl = gsap.timeline({ defaults: { ease: "brand" }, onUpdate: draw });
        tl.set([title, ...q("[data-hero-rest]"), ...header, q("[data-hero-frame]")[0]], { visibility: "visible" })
          .set(layer, { clipPath: `url(#${clipId})` })
          .from(header, { autoAlpha: 0, y: -8, duration: 0.9, stagger: 0.06 }, 0.1)
          .from(split.lines, { yPercent: 104, duration: 1.25, stagger: 0.1 }, 0.1)
          .from(q("[data-hero-rest]"), { autoAlpha: 0, y: 16, duration: 1.1, stagger: 0.08 }, 0.55)
          .to(s, { stem: 1, duration: 0.9 }, 0.3)
          .to(s, { upper: 1, duration: 0.85 }, 0.7)
          .to(s, { lower: 1, duration: 0.95 }, 0.82)
          .fromTo(q("[data-window-photo]"), { scale: 1.22 }, { scale: 1, duration: 3, ease: "power2.out" }, 0.3)
          .to(s, { k: 14, duration: 1.35, ease: "power3.inOut" }, 1.85)
          .fromTo(q("[data-frame-tone]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: "none" }, 2.8)
          .set(layer, { clipPath: "none" });
        markMotionReady();

        // Afterwards the picture drifts a little slower than the page.
        gsap.fromTo(
          q("[data-window-photo]"),
          { yPercent: 0 },
          {
            yPercent: 5,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: q("[data-hero-frame]")[0], start: "top top", end: "bottom top", scrub: true },
          },
        );

        return () => {
          split.revert();
          gsap.set(layer, { clipPath: "none" });
        };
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
    <section id="top" ref={root} aria-labelledby="about-hero-title" className="relative overflow-clip">
      <div className="wrap grid-12 gap-y-12 pb-[calc(var(--section-y)*0.75)] pt-[calc(var(--header-h)+clamp(2.5rem,7vh,5.5rem))]">
        <div className="col-span-12 flex flex-col md:col-span-10 lg:col-[1/span_7] lg:justify-between lg:pr-6">
          <h1 id="about-hero-title" data-hero-title data-intro className="type-display">
            Clarity at the heart of marketing.
          </h1>
          <div className="mt-10 max-w-[34rem] lg:mt-12">
            <p data-hero-rest data-intro className="type-lead text-ink">
              Biamont is a marketing management and communications company based in Dubai. We look at strategy,
              digital marketing, advertising and public relations as parts of one picture, and help businesses
              decide what to do with what they see.
            </p>
            <div data-hero-rest data-intro className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <ActionLink href="/services" tone="outline">
                What we do
              </ActionLink>
              <TextLink href={CONTACT_HREF}>Start a conversation</TextLink>
            </div>
          </div>
        </div>

        <figure
          data-hero-frame
          data-intro
          className="relative col-span-12 -mx-[var(--gutter)] aspect-[4/5] overflow-hidden md:col-span-8 md:mx-0 lg:col-[8/span_5]"
        >
          <span data-frame-tone aria-hidden="true" className="invisible absolute inset-0 bg-ink" />
          <div data-window className="absolute inset-0 overflow-hidden">
            <div data-window-photo className="absolute -inset-y-[4%] inset-x-0 origin-[60%_62%]">
              <Image
                src={photos.aboutHero.src}
                alt={photos.aboutHero.alt}
                fill
                placeholder="blur"
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 560px, (min-width: 768px) 66vw, 100vw"
                className="photo-grade object-cover object-[50%_68%]"
              />
            </div>
          </div>
          <svg aria-hidden="true" width="0" height="0" className="absolute">
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <rect data-window-stem x="0" y="0" width="10" height={MARK.height} transform={place(1)} />
              <path data-window-upper d={MARK.upper} transform={bowl(1)} />
              <path data-window-lower d={MARK.lower} transform={bowl(1)} />
            </clipPath>
          </svg>
        </figure>
      </div>
    </section>
  );
}
