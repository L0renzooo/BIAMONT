"use client";

import { useRef } from "react";
import Link from "next/link";
import { LOCKUP, MARK, WORDMARK, WORDMARK_GLYPHS } from "@/lib/brand-geometry";
import { company, navigation } from "@/lib/site";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

export function SiteFooter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Bookend to the hero: the peaks turn back into the B while the
        // letters rise out of the baseline one after another.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-footer-mark]",
            start: "top bottom",
            end: "bottom bottom-=4%",
            scrub: 0.9,
          },
        });
        tl.fromTo(
          "[data-footer-symbol]",
          { rotation: -90, svgOrigin: `${MARK.width / 2} ${MARK.height / 2}` },
          { rotation: 0, svgOrigin: `${MARK.width / 2} ${MARK.height / 2}`, ease: "power2.out" },
          0,
        ).fromTo("[data-footer-glyph]", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, ease: "power3.out" }, 0.05);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const year = 2026;

  return (
    <footer ref={root} data-header-theme="dark" className="relative overflow-clip bg-night text-on-night">
      <div className="wrap grid-12 gap-y-12 pt-[clamp(5rem,10vw,8rem)]">
        <p className="type-lead col-span-12 max-w-[24rem] text-on-night md:col-span-6 lg:col-[1/span_4]">
          Marketing management and communications, from Dubai.
        </p>

        <nav aria-label="Footer" className="col-span-6 md:col-span-3 lg:col-[7/span_2]">
          <ul className="type-body space-y-2">
            {navigation.map((n) => (
              <li key={n.label}>
                <Link
                  href={n.href}
                  className="text-on-night-muted transition-colors duration-300 hover:text-on-night"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="type-small col-span-12 space-y-5 text-on-night-muted md:col-span-3 lg:col-[9/span_4]">
          <p className="text-on-night">{company.legalName}</p>
          <address className="not-italic">
            {company.address.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <p>
            {company.type}
            <br />
            Formation number {company.formationNumber}
          </p>
        </div>
      </div>

      <div className="wrap mt-[clamp(4rem,9vw,8rem)]">
        <svg
          data-footer-mark
          viewBox={`0 -2 ${LOCKUP.width} ${LOCKUP.height + 4}`}
          className="block h-auto w-full overflow-visible fill-current"
          role="img"
          aria-label="Biamont"
        >
          <g data-footer-symbol>
            <path d={MARK.stem} />
            <path d={MARK.upper} />
            <path d={MARK.lower} />
          </g>
          <clipPath id="footer-word-clip">
            <rect x={LOCKUP.wordX - 2} y={-2} width={WORDMARK.width + 4} height={LOCKUP.height + 4} />
          </clipPath>
          <g clipPath="url(#footer-word-clip)">
            <g transform={`translate(${LOCKUP.wordX} 0)`}>
              <g transform={WORDMARK.transform}>
                {WORDMARK_GLYPHS.map((g, i) => (
                  <path key={i} data-footer-glyph d={g.d} />
                ))}
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="wrap type-small mt-10 flex flex-col gap-3 border-t border-night-line py-6 text-on-night-muted md:flex-row md:items-center md:justify-between">
        <p>
          &copy; {year} {company.legalName}
        </p>
        <a href="#top" className="self-start transition-colors duration-300 hover:text-on-night md:self-auto">
          Back to top
        </a>
      </div>
    </footer>
  );
}
