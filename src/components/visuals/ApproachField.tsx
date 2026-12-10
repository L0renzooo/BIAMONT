"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { MARK } from "@/lib/brand-geometry";

/**
 * A field of points that changes state with the visitor's progress:
 * 0  Understand  scattered information, drifting
 * 1  Define      the same points ordered along lines converging on one point
 * 2  Activate    the points settle into the Biamont mark, turned into its
 *                rising two-peaked profile, with a pulse travelling along it
 * Values between states interpolate, with a per-point delay.
 */

export type ApproachFieldHandle = { setProgress: (p: number) => void };

type P = {
  ax: number; ay: number; // cloud
  ray: number; s0: number; // ray index and position along it
  cx: number; cy: number; // mark outline
  delay: number;
  size: number;
  tone: number;
  seed: number;
};

const VP = { x: 0.9, y: 0.5 };
const RAYS = 11;

const rand = (seed: number) => {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Evenly spaced points along the outline of the mark, turned a quarter left. */
function sampleMark(count: number) {
  const segs: { len: number; at: (t: number) => [number, number] }[] = [];
  const S = 10;
  const H = MARK.height;
  const line = (x1: number, y1: number, x2: number, y2: number) => ({
    len: Math.hypot(x2 - x1, y2 - y1),
    at: (t: number) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t] as [number, number],
  });
  const halfArc = (cx: number, cy: number, r: number) => ({
    len: Math.PI * r,
    at: (t: number) => {
      const a = -Math.PI / 2 + Math.PI * t;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
    },
  });
  // Stem
  segs.push(line(0, 0, S, 0), line(S, 0, S, H), line(S, H, 0, H), line(0, H, 0, 0));
  // Upper bowl (r 13, centre 16,13) and lower bowl (r 18, centre 16,45.5)
  segs.push(halfArc(16, 13, 13), line(16, 26, 16, 0));
  segs.push(halfArc(16, 45.5, 18), line(16, 63.5, 16, 27.5));
  const total = segs.reduce((a, s) => a + s.len, 0);
  const out: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    let d = (i / count) * total;
    let k = 0;
    while (d > segs[k].len && k < segs.length - 1) {
      d -= segs[k].len;
      k++;
    }
    const [x, y] = segs[k].at(d / segs[k].len);
    // Rotate -90°: (x, y) -> (y, W - x), so the stem becomes the baseline
    // and the bowls rise as peaks, smaller first.
    out.push([y, MARK.width - x]);
  }
  return out;
}

export const ApproachField = forwardRef<ApproachFieldHandle, { className?: string }>(function ApproachField(
  { className },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const wakeRef = useRef<() => void>(() => {});

  useImperativeHandle(ref, () => ({
    setProgress: (p: number) => {
      progress.current = p;
      wakeRef.current();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const N = small ? 150 : 230;
    const r = rand(7);
    const markPts = sampleMark(N);

    const pts: P[] = Array.from({ length: N }, (_, i) => {
      // Cloud: loose, uneven distribution weighted to the left
      const a = r() * Math.PI * 2;
      const rad = Math.pow(r(), 0.65);
      return {
        ax: 0.42 + Math.cos(a) * rad * 0.4 + (r() - 0.5) * 0.08,
        ay: 0.5 + Math.sin(a) * rad * 0.36,
        ray: i % RAYS,
        s0: r(),
        cx: markPts[i][0],
        cy: markPts[i][1],
        delay: r() * 0.35,
        size: 0.8 + r() * 1.6,
        tone: r(),
        seed: r() * 1000,
      };
    });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let visible = false;
    let raf = 0;
    let time = 0;
    let last = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
    };

    const rayAngle = (k: number) => {
      const spread = 0.62;
      return Math.PI + (k / (RAYS - 1) - 0.5) * 2 * spread;
    };

    const draw = () => {
      if (!w || !h) return;
      const p = progress.current;
      const ab = clamp01(p);
      const bc = clamp01(p - 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const unit = Math.min(w, h * 1.25);
      const ox = (w - unit) / 2;
      const oy = (h - unit / 1.25) / 2;
      const X = (nx: number) => ox + nx * unit;
      const Y = (ny: number) => oy + ny * (unit / 1.25);
      const vpx = X(VP.x);
      const vpy = Y(VP.y);
      const rayLen = unit * 0.95;

      // Guide lines for "Define": fade in towards state 1, out towards 2.
      const lineAlpha = Math.max(0, 1 - Math.abs(p - 1) * 1.4) * 0.34;
      if (lineAlpha > 0.003) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(237,237,235,${lineAlpha.toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < RAYS; k++) {
          const a = rayAngle(k);
          const reach = rayLen * (0.35 + 0.65 * ease(clamp01(ab * 1.4 - k * 0.03)));
          ctx.moveTo(vpx, vpy);
          ctx.lineTo(vpx + Math.cos(a) * reach, vpy + Math.sin(a) * reach);
        }
        ctx.stroke();
      }

      // Mark outline, drawn faintly once the points have gathered.
      const markScale = (unit * 0.74) / MARK.height;
      const mx = w / 2 - (MARK.height * markScale) / 2;
      const my = h / 2 - (MARK.width * markScale) / 2 + unit * 0.02;

      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const e1 = ease(clamp01((ab - pt.delay) / 0.65));
        const e2 = ease(clamp01((bc - pt.delay) / 0.65));

        // A: drifting cloud
        const drift = reduce ? 0 : 1;
        const ax = X(pt.ax) + Math.sin(time * 0.35 + pt.seed) * 10 * drift;
        const ay = Y(pt.ay) + Math.cos(time * 0.28 + pt.seed * 1.3) * 8 * drift;

        // B: on a ray, flowing slowly towards the vanishing point
        const flow = reduce ? 0 : time * 0.035;
        const s = (pt.s0 + flow) % 1;
        const dist = rayLen * (0.08 + 0.92 * Math.pow(1 - s, 1.35));
        const a = rayAngle(pt.ray);
        const bx = vpx + Math.cos(a) * dist;
        const by = vpy + Math.sin(a) * dist;

        // C: on the mark outline
        const cx = mx + pt.cx * markScale;
        const cy = my + pt.cy * markScale;

        const x1 = ax + (bx - ax) * e1;
        const y1 = ay + (by - ay) * e1;
        const x = x1 + (cx - x1) * e2;
        const y = y1 + (cy - y1) * e2;

        // Brightness: cloud varies; rays fade near the vanishing point;
        // on the mark a slow pulse runs along the outline.
        const cloudA = 0.3 + pt.tone * 0.6;
        const rayA = 0.25 + 0.75 * Math.pow(1 - s, 0.6) * (0.6 + pt.tone * 0.4);
        const pulse = reduce ? 0.85 : 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(i / pts.length * Math.PI * 4 - time * 1.4), 3);
        const alpha = cloudA + (rayA - cloudA) * e1;
        const alphaC = alpha + (pulse - alpha) * e2;
        const size = pt.size * (1 - e2) + (1.25 + pt.tone * 0.5) * e2;
        const silver = pt.tone > 0.82;

        ctx.fillStyle = silver
          ? `rgba(160,164,172,${alphaC.toFixed(3)})`
          : `rgba(237,237,235,${alphaC.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      draw();
      if (visible && !reduce) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (reduce) {
        draw();
        return;
      }
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) wake();
    });
    io.observe(canvas);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wakeRef.current = () => {};
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
});
