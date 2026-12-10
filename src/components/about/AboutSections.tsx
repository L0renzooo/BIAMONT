"use client";

import { useRef } from "react";
import Image from "next/image";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Magnet } from "@/components/motion/Magnet";
import { ActionLink, TextLink } from "@/components/ui/Action";
import { BrandMark } from "@/components/brand/Brand";
import { photos } from "@/lib/photos";
import { company, CONTACT_HREF, perspectiveLenses, registeredActivities, services } from "@/lib/site";
import { gsap, MQ, SplitText, useGSAP } from "@/lib/gsap";

const disciplineTitle = (id: string) => services.find((s) => s.id === id)?.title ?? "";

/** Masked line reveal for a section heading (runs once). */
function revealTitle(title: HTMLElement | null) {
  if (!title) return () => {};
  const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
  gsap.from(split.lines, {
    yPercent: 104,
    duration: 1.2,
    stagger: 0.1,
    scrollTrigger: { trigger: title, start: "top 86%", once: true },
  });
  return () => split.revert();
}

/* ------------------------------------------------------------------
   Who we are: a statement that reads itself in as you scroll, then a
   photograph beside a short account of what the company covers.
------------------------------------------------------------------- */
export function WhoWeAre() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const undo = revealTitle(q("[data-title]")[0] as HTMLElement);
        const frame = q("[data-frame]")[0];
        // Opens from the centre outwards, like a pair of doors.
        gsap
          .timeline({ scrollTrigger: { trigger: frame, start: "top 88%", end: "top 35%", scrub: 0.8 } })
          .fromTo(frame, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
          .fromTo(q("[data-photo]")[0], { scale: 1.2 }, { scale: 1.02, ease: "none" }, 0);
        gsap.from(q("[data-activity]"), {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.1,
          stagger: 0.06,
          ease: "swift",
          scrollTrigger: { trigger: q("[data-activities]")[0], start: "top 88%", once: true },
        });
        return undo;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="who-we-are" ref={root} aria-labelledby="who-title" className="section-y relative bg-white">
      <div className="wrap grid-12 gap-y-10">
        <h2 id="who-title" data-title className="type-h2 col-span-12 md:col-span-10 lg:col-[1/span_7]">
          A broader view of marketing.
        </h2>
        <ScrollReveal
          as="p"
          text="Marketing rarely works in isolation. Research shapes strategy, strategy shapes communication, and the way a business reaches its audience affects how it is understood."
          className="type-h3 col-span-12 md:col-span-11 lg:col-[1/span_9] xl:col-[1/span_8]"
          start="top 85%"
          end="bottom 55%"
        />
      </div>

      <div className="wrap grid-12 mt-14 gap-y-12 md:mt-20">
        <figure
          data-frame
          className="relative col-span-12 -mx-[var(--gutter)] aspect-[4/3] overflow-hidden bg-line md:mx-0 lg:col-[1/span_7] lg:aspect-[6/5] lg:self-start"
        >
          <div data-photo className="absolute inset-0">
            <Image
              src={photos.aboutStudio.src}
              alt={photos.aboutStudio.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 770px, 100vw"
              className="photo-grade object-cover object-[34%_50%]"
            />
          </div>
        </figure>

        <div className="col-span-12 md:col-span-10 lg:col-[9/span_4] lg:self-end">
          <div className="space-y-5">
            <p className="type-body text-ink">
              Biamont works across that whole chain. Its registered activities cover marketing research and
              management, digital marketing, advertising and public relations, so a brief can be looked at from
              more than one angle before anyone settles on channels or campaigns.
            </p>
            <p className="type-body text-graphite">
              What we work toward is marketing that stays aligned with the objectives behind it, from the first
              piece of research to the way a message is finally received.
            </p>
          </div>

          <div data-activities className="mt-12">
            <h3 className="text-[1.0625rem] font-medium tracking-[-0.012em] text-ink">Registered activities</h3>
            <ul className="mt-4 border-t border-line">
              {registeredActivities.map((a) => (
                <li
                  key={a.name}
                  data-activity
                  className="flex flex-col gap-0.5 border-b border-line py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 lg:flex-col lg:gap-0.5 xl:flex-row xl:gap-6"
                >
                  <span className="type-small text-ink">{a.name}</span>
                  {disciplineTitle(a.discipline) !== a.name ? (
                    <span className="type-small shrink-0 text-mist">{disciplineTitle(a.discipline)}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Our perspective: what has to be understood before anything is said.
   The photograph starts out of focus and sharpens as it is reached.
------------------------------------------------------------------- */
export function Perspective() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const undo = revealTitle(q("[data-title]")[0] as HTMLElement);
        const frame = q("[data-frame]")[0];

        // Focus pull: a softened copy of the picture lifts away.
        gsap
          .timeline({ scrollTrigger: { trigger: frame, start: "top 92%", end: "center 52%", scrub: 0.6 } })
          .fromTo(q("[data-soft]")[0], { autoAlpha: 1 }, { autoAlpha: 0, ease: "power1.in" }, 0)
          .fromTo(q("[data-photo]"), { scale: 1.08 }, { scale: 1, ease: "none" }, 0);

        gsap.fromTo(
          q("[data-lens]"),
          { autoAlpha: 0.15, filter: "blur(6px)" },
          {
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 1.1,
            stagger: 0.12,
            ease: "power2.out",
            clearProps: "filter",
            scrollTrigger: { trigger: q("[data-lenses]")[0], start: "top 85%", once: true },
          },
        );
        return undo;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="perspective" ref={root} aria-labelledby="perspective-title" className="section-y relative">
      <div className="wrap grid-12 gap-y-10">
        <h2 id="perspective-title" data-title className="type-h2 col-span-12 md:col-span-10 lg:col-[1/span_7]">
          Clarity before communication.
        </h2>
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_5] lg:row-start-2">
          <p className="type-lead text-ink">
            Before deciding what to say or where to say it, it helps to see the situation clearly.
          </p>
          <p className="type-body mt-5 text-graphite">
            Good marketing tends to follow from understanding rather than from a channel or format chosen in
            advance. That means looking first at the business, the people it wants to reach, what it is trying to
            achieve and the environment its message will enter.
          </p>
        </div>
        <dl
          data-lenses
          className="col-span-12 grid gap-x-[clamp(16px,2vw,32px)] sm:grid-cols-2 lg:col-[7/span_6] lg:row-start-2 lg:self-end"
        >
          {perspectiveLenses.map((l) => (
            <div key={l.title} data-lens className="border-t border-line py-5">
              <dt className="text-[1.125rem] font-medium tracking-[-0.016em] text-ink">{l.title}</dt>
              <dd className="type-small mt-1.5 max-w-[17rem] text-graphite">{l.text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="wrap mt-14 md:mt-20">
        <figure
          data-frame
          className="relative -mx-[var(--gutter)] aspect-[4/3] overflow-hidden bg-line sm:aspect-[16/9] md:mx-0 lg:aspect-[21/9]"
        >
          <div data-photo className="absolute inset-0">
            <Image
              src={photos.aboutPerspective.src}
              alt={photos.aboutPerspective.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1440px) 1360px, 100vw"
              className="photo-grade object-cover object-[56%_52%]"
            />
          </div>
          <div data-soft aria-hidden="true" className="invisible absolute inset-0 opacity-0">
            <div data-photo className="absolute -inset-[3%]">
              <Image
                src={photos.aboutPerspective.src}
                alt=""
                fill
                sizes="(min-width: 1440px) 1360px, 100vw"
                className="photo-grade object-cover object-[56%_52%] blur-[22px]"
              />
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Based in Dubai: a horizon that opens into the city, with a second,
   closer photograph set over its lower edge.
------------------------------------------------------------------- */
export function BasedInDubai() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const undo = revealTitle(q("[data-title]")[0] as HTMLElement);
        const [wide, tall] = q("[data-frame]");
        const [wideImg, tallImg] = q("[data-photo]");

        // The panorama opens from a thin band at the skyline.
        gsap
          .timeline({ scrollTrigger: { trigger: wide, start: "top 85%", end: "bottom 70%", scrub: 0.8 } })
          .fromTo(wide, { clipPath: "inset(42% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power1.inOut" }, 0)
          .fromTo(wideImg, { scale: 1.18 }, { scale: 1.02, ease: "none" }, 0);

        gsap.fromTo(
          tall,
          { y: 90 },
          { y: -30, ease: "none", scrollTrigger: { trigger: tall, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          tallImg,
          { scale: 1.16 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: tall, start: "top bottom", end: "center 45%", scrub: 0.8 } },
        );
        gsap.from(q("[data-address]"), {
          clipPath: "inset(0% 100% 0% 0%)",
          duration: 1.2,
          stagger: 0.08,
          ease: "swift",
          scrollTrigger: { trigger: q("[data-addresses]")[0], start: "top 90%", once: true },
        });
        return undo;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="dubai" ref={root} aria-labelledby="dubai-title" className="section-y relative bg-white">
      <div className="wrap">
        <figure
          data-frame
          className="relative -mx-[var(--gutter)] aspect-[4/3] overflow-hidden bg-line sm:aspect-[16/9] md:mx-0 lg:aspect-[21/9]"
        >
          <div data-photo className="absolute inset-0 origin-[50%_45%]">
            <Image
              src={photos.aboutDubaiSkyline.src}
              alt={photos.aboutDubaiSkyline.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1440px) 1360px, 100vw"
              className="photo-grade object-cover object-[50%_42%]"
            />
          </div>
        </figure>
      </div>

      <div className="wrap grid-12 mt-12 gap-y-12 md:mt-16">
        <div className="col-span-12 md:col-span-10 lg:col-[1/span_6] lg:pt-4">
          <h2 id="dubai-title" data-title className="type-h2">
            Based in Dubai.
          </h2>
          <p className="type-lead mt-8 max-w-[34rem] text-ink">
            Biamont is based in Dubai, in a city where many audiences, languages and markets meet.
          </p>
          <p className="type-body mt-5 max-w-[34rem] text-graphite">
            From here, the company brings marketing management, digital marketing, advertising and public
            relations together within one multidisciplinary practice. Its registered office is at Meydan
            Grandstand, in Nad Al Sheba.
          </p>

          <dl data-addresses className="type-small mt-10 max-w-[34rem] border-t border-line">
            <div data-address className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-4">
              <dt className="text-graphite">Registered office</dt>
              <dd className="text-ink">
                {company.address.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <figure
          data-frame
          className="relative col-span-10 col-start-3 aspect-[4/5] overflow-hidden bg-line sm:col-span-7 sm:col-start-6 lg:col-[8/span_5] lg:-mt-[clamp(6rem,14vw,14rem)] lg:self-start lg:shadow-[0_0_0_10px_var(--white)]"
        >
          <div data-photo className="absolute inset-0">
            <Image
              src={photos.aboutDubaiArches.src}
              alt={photos.aboutDubaiArches.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 560px, 80vw"
              className="photo-grade object-cover object-[50%_60%]"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Closing invitation. The mark assembles beside the heading.
------------------------------------------------------------------- */
export function AboutCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-cta-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 72%", once: true } });
        tl.from(q("[data-part='stem']"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8 }, 0)
          .from(q("[data-part='upper'], [data-part='lower']"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.8, stagger: 0.1 }, 0.3)
          .from(split.lines, { yPercent: 104, duration: 1.2, stagger: 0.1 }, 0.15)
          .from(q("[data-cta-rest]"), { autoAlpha: 0, y: 14, duration: 1, stagger: 0.08 }, 0.45);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="about-cta-title" className="section-y relative">
      {/* Two columns: the mark in a fixed, proportioned area; the text group
          (headline, paragraph, actions) stacked in the wider column. The
          mark is sized by width with an explicit aspect ratio, so its box
          never depends on how a browser resolves an SVG's intrinsic size. */}
      <div className="wrap grid-12 items-center gap-y-9">
        <div className="col-span-12 lg:col-[1/span_4] lg:flex lg:justify-end lg:pr-[clamp(1rem,3vw,3rem)]">
          <BrandMark
            data-cta-mark
            className="block aspect-[34/63.5] h-auto w-[clamp(2.75rem,8vw,4rem)] text-ink lg:w-[clamp(7rem,10.5vw,10.5rem)]"
          />
        </div>
        <div className="col-span-12 min-w-0 md:col-span-10 lg:col-[6/span_7]">
          <h2 id="about-cta-title" data-cta-title className="type-h2 max-w-[13ch]">
            Let&rsquo;s get to know your business.
          </h2>
          <p data-cta-rest className="type-lead mt-7 max-w-[34rem] text-ink md:mt-9">
            Tell us what you are working toward, and we can look together at how Biamont&rsquo;s marketing and
            communications capabilities could support your next steps.
          </p>
          <div data-cta-rest className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Magnet padding={50} strength={5} max={10}>
              <ActionLink href={CONTACT_HREF}>Get in touch</ActionLink>
            </Magnet>
            <TextLink href="/services">Explore our services</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
