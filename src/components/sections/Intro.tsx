"use client";

import { useRef } from "react";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextLink } from "@/components/ui/Action";
import { photos } from "@/lib/photos";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

export function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const main = root.current!.querySelector("[data-intro-main]");
        const mainImg = root.current!.querySelector("[data-intro-main] [data-photo]");
        const detail = root.current!.querySelector("[data-intro-detail]");
        const detailImg = root.current!.querySelector("[data-intro-detail] [data-photo]");

        // The main photograph rises into its frame like a lifting blind,
        // settling from a slightly closer crop as it opens.
        gsap
          .timeline({ scrollTrigger: { trigger: main, start: "top 92%", end: "top 38%", scrub: 0.8 } })
          .fromTo(main, { clipPath: "inset(16% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
          .fromTo(mainImg, { scale: 1.14 }, { scale: 1, ease: "none" }, 0);

        // Once open, the two images drift at different depths.
        gsap.fromTo(
          mainImg,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: { trigger: main, start: "top 38%", end: "bottom top", scrub: true },
          },
        );
        gsap.fromTo(
          detail,
          { y: 70 },
          { y: -30, ease: "none", scrollTrigger: { trigger: detail, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          detailImg,
          { scale: 1.12 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: detail, start: "top bottom", end: "center 45%", scrub: 0.8 } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="intro-title" className="section-y relative overflow-clip bg-white">
      <div className="wrap grid-12 gap-y-10 md:gap-y-14">
        <ScrollReveal
          id="intro-title"
          text="Good marketing starts with a clear direction."
          className="type-h2 col-span-12 md:col-span-10 lg:col-[1/span_8]"
        />

        <figure
          data-intro-main
          className="relative col-span-12 -mx-[var(--gutter)] aspect-[4/3] overflow-hidden bg-line md:mx-0 lg:col-[1/span_7] lg:row-start-2 lg:aspect-[5/4] lg:self-start"
        >
          <div data-photo className="absolute -inset-y-[4%] inset-x-0">
            <Image
              src={photos.conversation.src}
              alt={photos.conversation.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 760px, 100vw"
              className="photo-grade object-cover object-[52%_50%]"
            />
          </div>
        </figure>

        <div className="col-span-12 flex flex-col gap-12 md:flex-row md:items-end md:gap-10 lg:col-[9/span_4] lg:row-start-2 lg:flex-col lg:items-stretch lg:justify-between lg:self-stretch">
          <div className="md:flex-1">
            <p className="type-lead text-ink">
              We bring strategy, advertising and communication together to help businesses connect with the right
              audiences and make more considered marketing decisions.
            </p>
            <p className="type-body mt-6 text-graphite">
              That means deciding what matters before deciding where to appear, and keeping every channel working
              towards the same goal.
            </p>
            <div className="mt-8">
              <TextLink href="#approach">See how we work</TextLink>
            </div>
          </div>

          <figure
            data-intro-detail
            className="relative hidden aspect-[4/3] overflow-hidden bg-line md:block md:w-[40%] md:shrink-0 lg:w-[80%] lg:self-end"
          >
            <div data-photo className="absolute inset-0">
              <Image
                src={photos.moodboard.src}
                alt={photos.moodboard.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 360px, 40vw"
                className="photo-grade object-cover object-[50%_40%]"
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
