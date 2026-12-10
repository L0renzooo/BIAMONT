"use client";

import { useEffect, useRef } from "react";
import type { ServiceId } from "@/lib/site";
import { gsap, MQ } from "@/lib/gsap";

/**
 * A small geometric "alphabet" taken from the Biamont mark: one stem and
 * four half-discs. Each service rearranges the same parts, so the visual
 * language stays constant while the idea changes.
 *
 * Shapes are drawn around their own origin; each frame writes a transform
 * attribute, which keeps SVG transforms predictable across browsers.
 */

type Pose = { x: number; y: number; r: number; s: number; o: number };
type Shape = "bar" | "d1" | "d2" | "d3" | "d4";

const W = 400;
const H = 480;
// The drawing is framed square, centred on the compositions.
const VIEWBOX = `0 40 ${W} 400`;

// Half-disc of radius 1, flat edge on the y axis, bulging towards +x.
const DISC = "M0 -1A1 1 0 0 1 0 1Z";
// Stem of unit height centred on the origin; width is set by scale on x.
const BAR = "M-0.5 -0.5H0.5V0.5H-0.5Z";

const hide = (x = W / 2, y = H / 2): Pose => ({ x, y, r: 0, s: 0.001, o: 0 });

type Composition = {
  caption: string;
  shapes: Record<Shape, Pose & { sx?: number }>;
  rings: { draw: [number, number]; o: number }[];
};

export const compositions: Record<ServiceId, Composition> = {
  // Alignment: three peaks of rising scale on one baseline.
  strategy: {
    caption: "Alignment",
    shapes: {
      bar: { x: 200, y: 345, r: 90, s: 312, sx: 10, o: 1 },
      d1: { x: 72, y: 340, r: -90, s: 28, o: 1 },
      d2: { x: 158, y: 340, r: -90, s: 46, o: 1 },
      d3: { x: 286, y: 340, r: -90, s: 70, o: 1 },
      d4: hide(286, 340),
    },
    rings: [
      { draw: [0, 0], o: 0 },
      { draw: [0, 0], o: 0 },
      { draw: [0, 0], o: 0 },
    ],
  },
  // Systems: four modules turning around one centre.
  digital: {
    caption: "Systems",
    shapes: {
      bar: { x: 200, y: 240, r: 0, s: 0.001, sx: 10, o: 0 },
      d1: { x: 196, y: 180, r: 0, s: 56, o: 1 },
      d2: { x: 260, y: 236, r: 90, s: 56, o: 1 },
      d3: { x: 204, y: 300, r: 180, s: 56, o: 1 },
      d4: { x: 140, y: 244, r: 270, s: 56, o: 1 },
    },
    rings: [
      { draw: [0, 0], o: 0 },
      { draw: [0, 0], o: 0 },
      { draw: [0, 0], o: 0 },
    ],
  },
  // Reach: one source, its message travelling outwards.
  advertising: {
    caption: "Reach",
    shapes: {
      bar: { x: 84, y: 240, r: 0, s: 168, sx: 10, o: 1 },
      d1: { x: 100, y: 240, r: 0, s: 72, o: 1 },
      d2: hide(100, 240),
      d3: hide(100, 240),
      d4: hide(100, 240),
    },
    rings: [
      { draw: [0, 100], o: 1 },
      { draw: [0, 100], o: 0.7 },
      { draw: [0, 100], o: 0.4 },
    ],
  },
  // Dialogue: two voices facing each other inside one relationship.
  relations: {
    caption: "Dialogue",
    shapes: {
      bar: { x: 200, y: 240, r: 0, s: 0.001, sx: 10, o: 0 },
      d1: { x: 118, y: 240, r: 0, s: 70, o: 1 },
      d2: { x: 282, y: 240, r: 180, s: 70, o: 1 },
      d3: hide(),
      d4: hide(),
    },
    rings: [
      { draw: [0, 0], o: 0 },
      { draw: [0, 0], o: 0 },
      { draw: [0, 100], o: 0.55 },
    ],
  },
};

// Arcs for "Reach" (centred on the source) and a full ring for "Dialogue".
const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const a = (d: number) => [cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)];
  const [x1, y1] = a(from);
  const [x2, y2] = a(to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};
const RINGS = [
  arc(100, 240, 130, -42, 42),
  arc(100, 240, 190, -38, 38),
  // Third ring doubles as the full circle for "Dialogue": drawn from the top.
  `M200 84A156 156 0 1 1 199.99 84`,
];
const REACH_THIRD = arc(100, 240, 250, -34, 34);

export function ServiceFigure({ active }: { active: ServiceId }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const poses = useRef<Record<Shape, Pose & { sx?: number }> | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const comp = compositions[active];
    const reduce = window.matchMedia(MQ.reduce).matches;
    const shapes = Object.keys(comp.shapes) as Shape[];

    if (!poses.current) {
      poses.current = structuredClone(comp.shapes);
    }
    const current = poses.current;

    const write = () => {
      shapes.forEach((key) => {
        const el = svg.querySelector<SVGPathElement>(`[data-shape="${key}"]`);
        if (!el) return;
        const p = current[key];
        const sx = key === "bar" ? (p.sx ?? 10) : p.s;
        el.setAttribute(
          "transform",
          `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.r.toFixed(2)}) scale(${sx.toFixed(3)} ${p.s.toFixed(3)})`,
        );
        el.style.opacity = p.o.toFixed(3);
      });
    };

    const ringEls = Array.from(svg.querySelectorAll<SVGPathElement>("[data-ring]"));
    // The third ring changes shape between a wide arc and a full circle.
    const third = ringEls[2];
    const thirdShape = active === "advertising" ? REACH_THIRD : RINGS[2];

    const duration = reduce || first.current ? 0 : 1.05;
    first.current = false;

    const tl = gsap.timeline({ defaults: { ease: "swift", duration } });
    shapes.forEach((key, i) => {
      tl.to(current[key], { ...comp.shapes[key], onUpdate: write }, i * (duration ? 0.045 : 0));
    });

    // Rings: retract, swap geometry if needed, then draw.
    ringEls.forEach((ring, i) => {
      const target = comp.rings[i];
      tl.to(ring, { drawSVG: "0% 0%", opacity: 0, duration: duration * 0.45, ease: "power2.in" }, 0);
      if (ring === third) {
        tl.add(() => third.setAttribute("d", thirdShape), duration * 0.45);
      }
      if (target.o > 0) {
        tl.fromTo(
          ring,
          { drawSVG: "0% 0%", opacity: target.o },
          { drawSVG: `${target.draw[0]}% ${target.draw[1]}%`, opacity: target.o, duration: duration * 0.9, ease: "brand" },
          duration * 0.5 + i * (duration ? 0.08 : 0),
        );
      }
    });
    write();

    return () => {
      tl.kill();
    };
  }, [active]);

  return (
    <svg ref={svgRef} viewBox={VIEWBOX} className="block h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sf-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f5f7" />
          <stop offset="0.38" stopColor="#a9adb3" />
          <stop offset="0.55" stopColor="#3b3c40" />
          <stop offset="0.72" stopColor="#c9ccd1" />
          <stop offset="1" stopColor="#7d8087" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="var(--ink)" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {RINGS.map((d, i) => (
          <path key={i} data-ring d={d} style={{ opacity: 0 }} />
        ))}
      </g>
      <path data-shape="bar" d={BAR} fill="var(--ink)" />
      <path data-shape="d1" d={DISC} fill="var(--ink)" />
      <path data-shape="d2" d={DISC} fill="url(#sf-metal)" />
      <path data-shape="d3" d={DISC} fill="var(--ink)" />
      <path data-shape="d4" d={DISC} fill="var(--graphite)" />
    </svg>
  );
}
