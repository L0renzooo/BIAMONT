"use client";

import { useRef } from "react";
import MetallicMark, { type MetallicMarkHandle } from "@/components/visuals/MetallicMark";
import { ActionLink, TextLink } from "@/components/ui/Action";
import { Magnet } from "@/components/motion/Magnet";
import Link from "next/link";
import { CONTACT_HREF, serviceHref, services } from "@/lib/site";
import { gsap, markMotionReady, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const mark = useRef<MetallicMarkHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const headline = root.current!.querySelector<HTMLElement>("[data-hero-title]")!;
        const split = SplitText.create(headline, { type: "lines", mask: "lines", linesClass: "hero-line" });
        const outline = mark.current?.outline();
        const strokes = outline ? Array.from(outline.querySelectorAll("[data-outline]")) : [];
        const rest = root.current!.querySelectorAll("[data-hero-rest]");
        const header = document.querySelectorAll("[data-intro='header']");

        // Entrance: the mark is drawn, then filled with metal while the
        // headline rises out of its own baseline.
        const tl = gsap.timeline({ defaults: { ease: "brand" } });
        tl.set([headline, ...rest, ...header], { visibility: "visible" })
          .set(outline ?? [], { autoAlpha: 1 })
          .from(split.lines, { yPercent: 104, duration: 1.3, stagger: 0.11 }, 0.15)
          .fromTo(strokes, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.25, stagger: 0.14, ease: "swift" }, 0.05)
          .add(() => mark.current?.playIntro(), 0.85)
          .to(outline ?? [], { autoAlpha: 0, duration: 0.9 }, 1.75)
          .from(header, { autoAlpha: 0, y: -8, duration: 0.9, stagger: 0.06 }, 0.3)
          .from(rest, { autoAlpha: 0, y: 18, duration: 1.1, stagger: 0.08 }, 0.6);
        markMotionReady();

        // Scroll: the B turns a quarter and becomes the rising, two-peaked
        // profile. The headline drifts up slightly slower than the page.
        const turn = { deg: 0 };
        gsap.to(turn, {
          deg: -90,
          ease: "none",
          onUpdate: () => mark.current?.setRotation(turn.deg),
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom 15%",
            scrub: 0.8,
          },
        });

        return () => {
          split.revert();
          mark.current?.setRotation(0);
        };
      });

      mm.add(MQ.reduce, () => {
        mark.current?.playIntro();
        markMotionReady();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // Make sure triggers measure with the final font metrics.
  useGSAP(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });

  return (
    <section id="top" ref={root} className="relative overflow-clip">
      <div className="wrap grid-12 pt-[calc(var(--header-h)+clamp(1rem,3vh,3rem))]">
        <h1
          data-hero-title
          data-intro
          className="type-display col-span-12 lg:col-[1/span_9] lg:row-start-1 lg:self-end lg:pb-[clamp(0.5rem,3vh,2.5rem)] relative z-10"
        >
          Marketing
          <br /> with direction.
        </h1>

        <div
          className="relative col-span-12 row-start-3 -mx-[var(--gutter)] mt-6 h-[clamp(340px,92vw,520px)] text-mist md:col-[8/span_5] md:row-start-2 md:mx-0 md:mt-0 md:h-[clamp(360px,52vw,460px)] md:self-center lg:col-[7/span_6] lg:row-start-1 lg:mt-0 lg:h-[clamp(440px,calc(100svh-300px),780px)]"
          aria-hidden="true"
        >
          <MetallicMark
            ref={mark}
            color="#e4e7ec"
            lightMode
            density={2.4}
            softness={0.12}
            dispersion={0.1}
            distortion={0.06}
            edgeBend={0.62}
            angle={64}
            speed={0.55}
            scale={0.78}
            mouseTilt={0.7}
            dpr={1.5}
          />
        </div>

        <div className="col-span-12 row-start-2 mt-8 grid grid-cols-subgrid content-center gap-y-8 md:col-[1/span_7] md:mt-6 lg:col-[1/span_12] lg:row-start-2 lg:mt-0">
          <span className="col-span-12 hidden h-px bg-line lg:block" data-hero-rest data-intro aria-hidden="true" />
          <p
            data-hero-rest
            data-intro
            className="type-lead col-span-12 max-w-[34rem] text-ink md:col-span-7 lg:col-span-5"
          >
            Biamont is a marketing management and communications company in Dubai. We connect strategy, digital
            marketing, advertising and public relations around one clear purpose.
          </p>
          <div
            data-hero-rest
            data-intro
            className="col-span-12 flex flex-wrap items-center gap-x-8 gap-y-5 md:col-span-7 lg:col-[6/span_4] lg:items-center lg:self-start"
          >
            <Magnet padding={50} strength={5} max={10}>
              <ActionLink href="/services">Explore our services</ActionLink>
            </Magnet>
            <TextLink href={CONTACT_HREF}>Start a conversation</TextLink>
          </div>
          <nav
            aria-label="Disciplines"
            data-hero-rest
            data-intro
            className="col-span-12 hidden lg:col-[10/span_3] lg:block"
          >
            <ul className="type-small">
              {services.map((s) => (
                <li key={s.id}>
                  <Link
                    href={serviceHref(s)}
                    className="group/d flex items-center justify-between border-b border-line py-2 text-graphite transition-colors duration-300 hover:text-ink"
                  >
                    {s.title}
                    <svg
                      viewBox="0 0 6 12"
                      aria-hidden="true"
                      className="h-2.5 w-[5px] -translate-x-1 fill-current opacity-0 transition-[opacity,transform] duration-500 ease-brand group-hover/d:translate-x-0 group-hover/d:opacity-100"
                    >
                      <path d="M0 0A6 6 0 0 1 0 12Z" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="h-[clamp(3rem,8vh,6rem)]" aria-hidden="true" />
    </section>
  );
}
