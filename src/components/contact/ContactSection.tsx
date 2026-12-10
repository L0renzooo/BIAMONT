"use client";

import { useRef, useState, type CSSProperties } from "react";
import { company } from "@/lib/site";
import { MARK } from "@/lib/brand-geometry";
import { gsap, markMotionReady, MQ, SplitText, useGSAP } from "@/lib/gsap";
import { ContactForm, type EnquiryProgress } from "./ContactForm";


/**
 * The mark completes as the enquiry does: the stem fills once a name is
 * given, the upper bowl with a valid email address, the lower bowl with a
 * description of the project. A quiet reflection of the form, never a
 * requirement or a progress bar to read.
 */
function EnquiryMark({ progress }: { progress: EnquiryProgress }) {
  const part = (done: boolean, origin: string, axis: "x" | "y"): CSSProperties => ({
    transformBox: "fill-box",
    transformOrigin: origin,
    transform: done ? "scale(1, 1)" : axis === "y" ? "scale(1, 0)" : "scale(0, 1)",
    transition: "transform 0.9s var(--ease-brand)",
  });
  return (
    <svg
      viewBox={`-0.5 -0.5 ${MARK.width + 1} ${MARK.height + 1}`}
      aria-hidden="true"
      className="block aspect-[35/64.5] h-auto w-[clamp(3.75rem,5vw,4.75rem)] shrink-0 overflow-visible"
    >
      <g fill="none" stroke="var(--line-strong)" strokeWidth={1} vectorEffect="non-scaling-stroke">
        <path data-mark-outline d={MARK.stem} vectorEffect="non-scaling-stroke" />
        <path data-mark-outline d={MARK.upper} vectorEffect="non-scaling-stroke" />
        <path data-mark-outline d={MARK.lower} vectorEffect="non-scaling-stroke" />
      </g>
      <g fill="var(--ink)">
        <path d={MARK.stem} style={part(progress.name, "50% 100%", "y")} />
        <path d={MARK.upper} style={part(progress.email, "0% 50%", "x")} />
        <path d={MARK.lower} style={part(progress.message, "0% 50%", "x")} />
      </g>
    </svg>
  );
}

export function ContactSection() {
  const root = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState<EnquiryProgress>({ name: false, email: false, message: false });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(root);
      const header = document.querySelectorAll("[data-intro='header']");

      mm.add(MQ.motion, () => {
        const title = q("[data-contact-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "hero-line" });
        const tl = gsap.timeline({ defaults: { ease: "brand" } });
        tl.set([...header, ...q("[data-intro]")], { visibility: "visible" })
          .from(header, { autoAlpha: 0, y: -8, duration: 0.9, stagger: 0.06 }, 0.1)
          .from(split.lines, { yPercent: 104, duration: 1.2, stagger: 0.1 }, 0.1)
          .from(q("[data-contact-lead]"), { autoAlpha: 0, y: 14, duration: 1 }, 0.35)
          .from(q("[data-field]"), { autoAlpha: 0, y: 18, duration: 1, stagger: 0.06 }, 0.3)
          // Each field's rule draws in from the left, then hands back to CSS
          // so focus and error states can thicken it.
          .fromTo(
            q(".field-input"),
            { backgroundSize: "0% 1px" },
            { backgroundSize: "100% 1px", duration: 1.1, stagger: 0.06, ease: "swift", clearProps: "backgroundSize" },
            0.4,
          )
          .from(q("[data-mark-outline]"), { drawSVG: "0%", duration: 1.4, stagger: 0.12, ease: "swift" }, 0.55)
          .from(q("[data-contact-aside]"), { autoAlpha: 0, y: 12, duration: 1, stagger: 0.08 }, 0.7);
        markMotionReady();
        return () => split.revert();
      });

      mm.add(MQ.reduce, () => {
        gsap.set([...header, ...q("[data-intro]")], { visibility: "visible" });
        markMotionReady();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="contact-title"
      className="relative pb-[clamp(4.5rem,9vw,8rem)] pt-[calc(var(--header-h)+clamp(2.25rem,6vh,4.5rem))]"
    >
      <div className="wrap grid-12 gap-y-14 lg:grid-rows-[auto_1fr] lg:gap-y-12">
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_5] lg:row-start-1">
          <h1
            id="contact-title"
            data-contact-title
            data-intro
            className="type-h2 max-w-[11ch]"
            style={{ fontSize: "clamp(2.6rem, 1.6rem + 2.9vw, 4.6rem)" }}
          >
            Let&rsquo;s start a conversation.
          </h1>
          <p data-contact-lead data-intro className="type-lead mt-6 max-w-[31rem] text-graphite md:mt-8">
            Tell us about your business, your objectives and what you are looking to achieve. We can then explore
            how Biamont&rsquo;s marketing and communications capabilities could support your next steps.
          </p>

          <div data-intro className="mt-12 hidden items-end gap-6 lg:flex">
            <EnquiryMark progress={progress} />
            <p data-contact-aside className="type-small max-w-[15rem] pb-1 text-graphite">
              Your name, an email address and a few words about your project are all we need to begin.
            </p>
          </div>
        </div>

        <div data-intro className="col-span-12 lg:col-[7/span_6] lg:row-[1/span_2] lg:pt-2">
          <ContactForm onProgress={setProgress} />
        </div>

        <div
          data-intro
          className="type-small col-span-12 grid gap-8 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6 xl:grid-cols-2 xl:gap-8 lg:col-[1/span_5] lg:row-start-2 lg:self-end"
        >
          <div data-contact-aside>
            <h2 className="text-graphite">Registered office</h2>
            <address className="mt-3 not-italic leading-[1.6] text-ink">
              {company.address.lines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>
          <div data-contact-aside>
            <h2 className="text-graphite">Company</h2>
            <p className="mt-3 leading-[1.6] text-ink">
              {company.legalName}
              <br />
              {company.type}
              <br />
              Formation number {company.formationNumber}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
