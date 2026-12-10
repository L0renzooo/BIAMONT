"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { photos, type Photo } from "@/lib/photos";
import { serviceDetails, services, strategyQuestions, type ServiceId } from "@/lib/site";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

const service = (id: ServiceId) => services.find((s) => s.id === id)!;

/* ------------------------------------------------------------------
   Shared parts
------------------------------------------------------------------- */

/** Capabilities as a ruled list. Each rule draws in when the list arrives. */
function Capabilities({ id, className = "" }: { id: ServiceId; className?: string }) {
  const s = service(id);
  return (
    <ul aria-label={`${s.title}: what it covers`} data-caps className={`type-body ${className}`}>
      {serviceDetails[id].capabilities.map((c) => (
        <li key={c} className="relative flex items-baseline gap-4 py-3.5">
          <span aria-hidden="true" data-cap-rule className="cap-rule absolute inset-x-0 top-0 block h-px bg-line" />
          <span aria-hidden="true" className="block h-px w-3 shrink-0 translate-y-[-0.3em] bg-mist" />
          <span className="text-ink">{c}</span>
        </li>
      ))}
    </ul>
  );
}

function Title({ id }: { id: ServiceId }) {
  return (
    <h2 id={`${service(id).slug}-title`} data-service-title className="type-h2">
      {service(id).title}
    </h2>
  );
}

function Picture({
  photo,
  sizes,
  className = "",
  position = "50% 50%",
  inner = "absolute inset-0",
}: {
  photo: Photo;
  sizes: string;
  className?: string;
  position?: string;
  inner?: string;
}) {
  return (
    <figure data-frame className={`relative overflow-hidden bg-line ${className}`}>
      <div data-photo className={inner}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          placeholder="blur"
          sizes={sizes}
          className="photo-grade object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    </figure>
  );
}

/**
 * Common motion for a service section: the title rises line by line and
 * the capability rules draw in. `extra` adds the section's own photo
 * treatment, so no two sections reveal their pictures the same way.
 */
function useSectionMotion(root: RefObject<HTMLElement | null>, extra?: (q: (s: string) => Element[]) => void) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-service-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, {
          yPercent: 104,
          duration: 1.2,
          stagger: 0.1,
          scrollTrigger: { trigger: title, start: "top 86%", once: true },
        });
        q("[data-caps]").forEach((list) => {
          gsap.from(list.querySelectorAll("[data-cap-rule]"), {
            scaleX: 0,
            duration: 1.1,
            stagger: 0.07,
            ease: "swift",
            scrollTrigger: { trigger: list, start: "top 88%", once: true },
          });
        });
        extra?.(q);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

function Section({
  id,
  sectionRef,
  tone,
  children,
}: {
  id: ServiceId;
  sectionRef: RefObject<HTMLElement | null>;
  tone: "paper" | "white";
  children: ReactNode;
}) {
  const s = service(id);
  return (
    <section
      id={s.slug}
      ref={sectionRef}
      aria-labelledby={`${s.slug}-title`}
      className={`section-y relative ${tone === "white" ? "bg-white" : ""}`}
    >
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------
   Marketing Strategy: a balanced split. Tall photograph, text and
   capabilities beside it, then the three questions strategy answers.
------------------------------------------------------------------- */
export function StrategySection() {
  const root = useRef<HTMLElement>(null);
  const d = serviceDetails.strategy;

  useSectionMotion(root, (q) => {
    const frame = q("[data-frame]")[0];
    // Opens downwards, as if a sheet were being pulled away.
    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: "top 88%", end: "top 30%", scrub: 0.8 } })
      .fromTo(frame, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
      .fromTo(q("[data-photo]")[0], { scale: 1.16, yPercent: -4 }, { scale: 1.02, yPercent: 0, ease: "none" }, 0);
  });

  return (
    <Section id="strategy" sectionRef={root} tone="paper">
      <div className="wrap grid-12 items-start gap-y-12">
        <Picture
          photo={photos.servicesStrategy}
          sizes="(min-width: 1024px) 660px, 100vw"
          position="42% 60%"
          className="col-span-12 -mx-[var(--gutter)] aspect-[4/3] md:mx-0 md:aspect-[16/10] lg:col-[1/span_6] lg:aspect-[4/5] lg:sticky lg:top-[calc(var(--header-h)+4.5rem)]"
        />
        <div className="col-span-12 md:col-span-10 lg:col-[8/span_5] lg:pt-4">
          <Title id="strategy" />
          <p className="type-lead mt-8 text-ink">{d.lead}</p>
          <p className="type-body mt-5 text-graphite">{d.body}</p>
          <Capabilities id="strategy" className="mt-10 border-b border-line" />

          <div className="mt-14">
            <h3 className="text-[1.25rem] font-medium leading-snug tracking-[-0.02em]">
              Three questions every plan should answer
            </h3>
            <dl className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-1 lg:gap-0 xl:grid-cols-1">
              {strategyQuestions.map((item) => (
                <div key={item.q} className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-6 lg:border-t lg:border-line lg:py-4">
                  <dt className="font-medium text-ink">{item.q}</dt>
                  <dd className="type-small mt-1 text-graphite lg:mt-0.5">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------
   Digital Marketing: text-led. Heading and copy share a row; below, a
   wide photograph with the capabilities set against its lower edge.
------------------------------------------------------------------- */
export function DigitalSection() {
  const root = useRef<HTMLElement>(null);
  const d = serviceDetails.digital;

  useSectionMotion(root, (q) => {
    const frame = q("[data-frame]")[0];
    // A horizontal wipe from the right, like a screen waking.
    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: "top 85%", end: "top 35%", scrub: 0.8 } })
      .fromTo(frame, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
      .fromTo(q("[data-photo]")[0], { xPercent: 6, scale: 1.1 }, { xPercent: 0, scale: 1, ease: "none" }, 0);
  });

  return (
    <Section id="digital" sectionRef={root} tone="white">
      <div className="wrap grid-12 gap-y-8">
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_6]">
          <Title id="digital" />
        </div>
        <div className="col-span-12 md:col-span-10 lg:col-[8/span_5] lg:self-end">
          <p className="type-lead text-ink">{d.lead}</p>
          <p className="type-body mt-5 text-graphite">{d.body}</p>
        </div>
      </div>

      <div className="wrap grid-12 mt-12 gap-y-10 md:mt-16">
        <Picture
          photo={photos.servicesDigital}
          sizes="(min-width: 1024px) 900px, 100vw"
          position="62% 40%"
          className="col-span-12 -mx-[var(--gutter)] aspect-[4/3] md:mx-0 md:aspect-[16/9] lg:col-[5/span_8] lg:row-start-1"
        />
        <div className="col-span-12 md:col-span-8 lg:col-[1/span_4] lg:row-start-1 lg:self-end lg:pr-4">
          <Capabilities id="digital" className="border-b border-line" />
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------
   Advertising & Media: image-led. A wide photograph of a blank display
   opens like a screen switching on, then the text sits beneath it.
------------------------------------------------------------------- */
export function AdvertisingSection() {
  const root = useRef<HTMLElement>(null);
  const d = serviceDetails.advertising;

  useSectionMotion(root, (q) => {
    const frame = q("[data-frame]")[0];
    gsap
      .timeline({ scrollTrigger: { trigger: frame, start: "top 90%", end: "center 55%", scrub: 0.8 } })
      .fromTo(frame, { clipPath: "inset(36% 6% 36% 6%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
      .fromTo(q("[data-photo]")[0], { scale: 1.22 }, { scale: 1.04, ease: "none" }, 0);
  });

  return (
    <Section id="advertising" sectionRef={root} tone="paper">
      <div className="wrap">
        <Picture
          photo={photos.servicesAdvertising}
          sizes="(min-width: 1440px) 1360px, 100vw"
          position="50% 38%"
          className="-mx-[var(--gutter)] aspect-[4/3] md:mx-0 md:aspect-[16/8] lg:aspect-[21/9]"
        />
      </div>
      <div className="wrap grid-12 mt-12 gap-y-10 md:mt-16">
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_6]">
          <Title id="advertising" />
          <p className="type-lead mt-8 max-w-[34rem] text-ink">{d.lead}</p>
          <p className="type-body mt-5 max-w-[34rem] text-graphite">{d.body}</p>
        </div>
        <div className="col-span-12 md:col-span-10 lg:col-[8/span_5] lg:pt-3">
          <Capabilities id="advertising" className="border-b border-line" />
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------
   Public Relations: the most human section. Text with a smaller
   conversation photograph beneath it, and a tall portrait beside.
   The two pictures move at different depths.
------------------------------------------------------------------- */
export function RelationsSection() {
  const root = useRef<HTMLElement>(null);
  const d = serviceDetails.relations;

  useSectionMotion(root, (q) => {
    const [tall, small] = q("[data-frame]");
    const [tallImg, smallImg] = q("[data-photo]");
    gsap
      .timeline({ scrollTrigger: { trigger: tall, start: "top 90%", end: "top 30%", scrub: 0.8 } })
      .fromTo(tall, { clipPath: "inset(14% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
      .fromTo(tallImg, { scale: 1.14 }, { scale: 1, ease: "none" }, 0);
    gsap.fromTo(
      tallImg,
      { yPercent: -3 },
      { yPercent: 3, ease: "none", immediateRender: false, scrollTrigger: { trigger: tall, start: "top 30%", end: "bottom top", scrub: true } },
    );
    if (small) {
      gsap.fromTo(
        small,
        { y: 60 },
        { y: -20, ease: "none", scrollTrigger: { trigger: small, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(
        smallImg,
        { scale: 1.12 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: small, start: "top bottom", end: "center 50%", scrub: 0.8 } },
      );
    }
  });

  return (
    <Section id="relations" sectionRef={root} tone="white">
      <div className="wrap grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_5] lg:row-start-1">
          <Title id="relations" />
          <p className="type-lead mt-8 text-ink">{d.lead}</p>
          <p className="type-body mt-5 text-graphite">{d.body}</p>
          <Capabilities id="relations" className="mt-10 border-b border-line" />
        </div>

        <Picture
          photo={photos.servicesRelations}
          sizes="(min-width: 1024px) 700px, 100vw"
          position="50% 62%"
          inner="absolute -inset-y-[4%] inset-x-0"
          className="col-span-12 -mx-[var(--gutter)] aspect-[4/5] md:mx-0 md:aspect-[4/3] lg:col-[7/span_6] lg:row-span-2 lg:row-start-1 lg:aspect-[4/5] lg:self-start"
        />

        <Picture
          photo={photos.servicesRelationsDetail}
          sizes="(min-width: 1024px) 420px, 50vw"
          position="55% 50%"
          className="col-span-12 hidden aspect-[4/3] md:block md:col-[5/span_8] lg:col-[2/span_4] lg:row-start-2 lg:self-end"
        />
      </div>
    </Section>
  );
}
