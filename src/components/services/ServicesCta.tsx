"use client";

import { useRef } from "react";
import { ActionLink, TextLink } from "@/components/ui/Action";
import { Magnet } from "@/components/motion/Magnet";
import { CONTACT_HREF } from "@/lib/site";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

export function ServicesCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>("[data-cta-title]")!;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 72%", once: true } });
        tl.from("[data-cta-rule]", { scaleX: 0, transformOrigin: "0% 50%", duration: 1.3, ease: "swift" }, 0)
          .from(split.lines, { yPercent: 104, duration: 1.2, stagger: 0.1 }, 0.15)
          .from("[data-cta-rest]", { autoAlpha: 0, y: 14, duration: 1, stagger: 0.08 }, 0.45);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="services-cta-title" className="section-y relative">
      <div className="wrap">
        <span data-cta-rule aria-hidden="true" className="block h-px w-full bg-line-strong" />
      </div>
      <div className="wrap grid-12 gap-y-10 pt-14 md:pt-20">
        <h2 id="services-cta-title" data-cta-title className="type-display col-span-12 md:col-span-10 lg:col-[1/span_7]">
          Let&rsquo;s find the right direction.
        </h2>
        <div className="col-span-12 md:col-span-8 lg:col-[9/span_4] lg:self-end">
          <p data-cta-rest className="type-lead text-ink">
            Whether you are reviewing your marketing direction or planning your next campaign, start a
            conversation with Biamont about what comes next.
          </p>
          <div data-cta-rest className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Magnet padding={50} strength={5} max={10}>
              <ActionLink href={CONTACT_HREF}>Get in touch</ActionLink>
            </Magnet>
            <TextLink href="/about">About Biamont</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
