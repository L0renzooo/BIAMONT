"use client";

import { useRef } from "react";
import Image from "next/image";
import { company } from "@/lib/site";
import { photos } from "@/lib/photos";
import { TextLink } from "@/components/ui/Action";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const frame = root.current!.querySelector("[data-about-frame]");
        const photo = root.current!.querySelector("[data-about-photo]");
        const title = root.current!.querySelector<HTMLElement>("[data-about-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });

        // The frame opens from a narrow slot, like a shutter, while the
        // photograph settles from a closer crop.
        gsap
          .timeline({ scrollTrigger: { trigger: frame, start: "top 90%", end: "top 30%", scrub: 0.8 } })
          .fromTo(frame, { clipPath: "inset(18% 22% 18% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
          .fromTo(photo, { scale: 1.22 }, { scale: 1.06, ease: "none" }, 0);

        // A slow vertical drift for the rest of the section.
        gsap.fromTo(
          photo,
          { yPercent: 0 },
          {
            yPercent: -4,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top 30%", end: "bottom top", scrub: true },
          },
        );

        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 85%", once: true },
        });
        gsap.from("[data-about-fact]", {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.2,
          stagger: 0.07,
          ease: "swift",
          scrollTrigger: { trigger: "[data-about-facts]", start: "top 88%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} aria-labelledby="about-title" className="section-y relative">
      <div className="wrap grid-12 items-center gap-y-12">
        <figure className="col-span-12 md:col-span-10 lg:col-[1/span_6]">
          <div
            data-about-frame
            className="relative -mx-[var(--gutter)] aspect-[4/5] overflow-hidden bg-line md:mx-0 lg:aspect-[9/10]"
          >
            <div data-about-photo className="absolute inset-0 origin-[50%_40%]">
              <Image
                src={photos.dubai.src}
                alt={photos.dubai.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 660px, (min-width: 768px) 80vw, 100vw"
                className="photo-grade object-cover object-[40%_50%]"
              />
            </div>
          </div>
        </figure>

        <div className="col-span-12 md:col-span-10 lg:col-[8/span_5]">
          <h2 id="about-title" data-about-title className="type-h2">
            A clearer perspective.
          </h2>
          <div className="mt-8 space-y-5 md:mt-10">
            <p className="type-lead text-ink">
              Biamont is a marketing management and communications company based in Dubai.
            </p>
            <p className="type-body text-graphite">
              We work across research, strategy, digital marketing, advertising and public relations. Keeping these
              disciplines together means the thinking behind a plan and the way it reaches people stay connected.
            </p>
            <p className="type-body text-graphite">
              Every engagement starts from the business and its audience. Channels, messages and media follow from
              there.
            </p>
          </div>

          <dl data-about-facts className="type-small mt-10 border-t border-line md:mt-12">
            {[
              ["Based in", "Dubai, United Arab Emirates"],
              ["Disciplines", "Marketing strategy, digital marketing, advertising and media, public relations"],
              ["Company", company.legalName],
            ].map(([k, v]) => (
              <div
                key={k}
                data-about-fact
                className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-4 md:grid-cols-[8.5rem_1fr]"
              >
                <dt className="text-graphite">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <TextLink href="/about" className="mt-8">
            More about Biamont
          </TextLink>
        </div>
      </div>
    </section>
  );
}
