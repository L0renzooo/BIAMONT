"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/**
 * An original architectural study: a worm's-eye view of a facade of
 * vertical fins beneath a deep canopy, rendered in perspective on a 2D
 * canvas. `setView(t)` moves the viewpoint (0–1), so the composition
 * shifts as the visitor scrolls: the section's idea, a change of perspective.
 */

export type FacadeHandle = { setView: (t: number) => void };

type V3 = [number, number, number];

const FINS = 46;
const SPACING = 1.5;
const DEPTH = 1.35;
const FIN_T = 0.16;
const TOP = 26;
const CANOPY = 3.2;
const CANOPY_DEPTH = 6.5;

export const PerspectiveFacade = forwardRef<FacadeHandle, { className?: string }>(function PerspectiveFacade(
  { className },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef(0.5);
  const drawRef = useRef<() => void>(() => {});

  useImperativeHandle(ref, () => ({
    setView: (t: number) => {
      view.current = t;
      drawRef.current();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let queued = false;

    const draw = () => {
      queued = false;
      if (!w || !h) return;
      const t = view.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Camera: below and in front of the facade, looking up and across.
      const yaw = (-34 + t * 14) * (Math.PI / 180);
      const pitch = (47 - t * 9) * (Math.PI / 180);
      const cam: V3 = [-6 + t * 5, 0, -17];
      const f = Math.max(w, h) * 0.7;
      const cx = w * 0.5;
      const cy = h * 0.94;

      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const project = (p: V3): [number, number, number] | null => {
        const x = p[0] - cam[0];
        const y = p[1] - cam[1];
        const z = p[2] - cam[2];
        // yaw around Y, then pitch around X
        const x1 = cyw * x - syw * z;
        const z1 = syw * x + cyw * z;
        const y2 = cp * y - sp * z1;
        const z2 = sp * y + cp * z1;
        if (z2 < 0.2) return null;
        return [cx + (f * x1) / z2, cy - (f * y2) / z2, z2];
      };

      // Sky
      const sky = ctx.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, "#f2f2f1");
      sky.addColorStop(1, "#dcdddf");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const poly = (pts: (V3)[], fill: string | CanvasGradient) => {
        const pr = pts.map(project);
        if (pr.some((p) => !p)) return;
        ctx.beginPath();
        pr.forEach((p, i) => (i ? ctx.lineTo(p![0], p![1]) : ctx.moveTo(p![0], p![1])));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };

      const x0 = -((FINS - 1) * SPACING) / 2;

      // Facade wall behind the fins
      const wallA = project([x0 - 2, 0, 0]);
      const wallB = project([x0 - 2, TOP, 0]);
      if (wallA && wallB) {
        const g = ctx.createLinearGradient(0, wallA[1], 0, wallB[1]);
        g.addColorStop(0, "#c9cbcf");
        g.addColorStop(1, "#e9eaeb");
        poly(
          [
            [x0 - 2, -4, 0],
            [-x0 + 2, -4, 0],
            [-x0 + 2, TOP, 0],
            [x0 - 2, TOP, 0],
          ],
          g,
        );
      }

      // Fins, far to near. Each fin shows its lit face and its thin edge.
      const order = Array.from({ length: FINS }, (_, i) => i).sort((a, b) => {
        const pa = project([x0 + a * SPACING, TOP / 2, -DEPTH / 2]);
        const pb = project([x0 + b * SPACING, TOP / 2, -DEPTH / 2]);
        return (pb?.[2] ?? 0) - (pa?.[2] ?? 0);
      });
      for (const i of order) {
        const x = x0 + i * SPACING;
        const bottom = project([x, -4, -DEPTH]);
        const topP = project([x, TOP, -DEPTH]);
        if (!bottom || !topP) continue;
        const shade = i / (FINS - 1);
        const g = ctx.createLinearGradient(bottom[0], bottom[1], topP[0], topP[1]);
        const dark = Math.round(96 + shade * 60);
        const light = Math.round(206 + shade * 30);
        g.addColorStop(0, `rgb(${dark},${dark + 2},${dark + 6})`);
        g.addColorStop(0.55, `rgb(${light - 30},${light - 28},${light - 24})`);
        g.addColorStop(1, `rgb(${light},${light + 1},${light + 3})`);
        // side face
        poly(
          [
            [x, -4, 0],
            [x, -4, -DEPTH],
            [x, TOP, -DEPTH],
            [x, TOP, 0],
          ],
          g,
        );
        // front edge
        poly(
          [
            [x, -4, -DEPTH],
            [x + FIN_T, -4, -DEPTH],
            [x + FIN_T, TOP, -DEPTH],
            [x, TOP, -DEPTH],
          ],
          "#f7f7f6",
        );
      }

      // Canopy: a deep, dark underside with a bright leading edge
      const under = project([0, TOP, -CANOPY_DEPTH]);
      const back = project([0, TOP, 0]);
      if (under && back) {
        const g = ctx.createLinearGradient(under[0], under[1], back[0], back[1]);
        g.addColorStop(0, "#3a3b3f");
        g.addColorStop(1, "#151517");
        poly(
          [
            [x0 - 6, TOP, 0],
            [-x0 + 6, TOP, 0],
            [-x0 + 6, TOP, -CANOPY_DEPTH],
            [x0 - 6, TOP, -CANOPY_DEPTH],
          ],
          g,
        );
      }
      poly(
        [
          [x0 - 6, TOP, -CANOPY_DEPTH],
          [-x0 + 6, TOP, -CANOPY_DEPTH],
          [-x0 + 6, TOP + CANOPY, -CANOPY_DEPTH],
          [x0 - 6, TOP + CANOPY, -CANOPY_DEPTH],
        ],
        "#d9dadc",
      );

      // Fine grain so the gradients read as material, not as a UI fill.
      ctx.globalAlpha = 0.05;
      ctx.drawImage(grain, 0, 0, w, h);
      ctx.globalAlpha = 1;
    };

    // Static grain tile
    const grain = document.createElement("canvas");
    grain.width = grain.height = 256;
    const gctx = grain.getContext("2d")!;
    const img = gctx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);

    const request = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(draw);
    };
    drawRef.current = request;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    return () => {
      ro.disconnect();
      drawRef.current = () => {};
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
});
