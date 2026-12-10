"use client";

/**
 * Adapted from React Bits "Magnet" (MIT, DavidHDev/react-bits).
 * Changes for Biamont: trimmed to translation only (no tilt/scale), a
 * gentler spring, a hard cap on travel, and an optional inner label
 * ([data-magnet-label]) that follows at half strength so the control
 * gains a little depth instead of simply sliding. Disabled for touch
 * input and reduced motion.
 */
import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

type Point = { x: number; y: number };
type Entry = { wrapper: HTMLElement; padding: number; wake: () => void };

const registry = new Set<Entry>();
const field: { pointer: Point | null; owner: Entry | null } = { pointer: null, owner: null };
let detach: (() => void) | null = null;

const reach = (rect: DOMRect, p: Point) => {
  const dx = p.x - (rect.left + rect.width / 2);
  const dy = p.y - (rect.top + rect.height / 2);
  const outside = Math.hypot(
    Math.max(0, Math.abs(dx) - rect.width / 2),
    Math.max(0, Math.abs(dy) - rect.height / 2),
  );
  return { dx, dy, outside };
};

const arbitrate = () => {
  let winner: Entry | null = null;
  let nearest = Infinity;
  for (const entry of registry) {
    if (!field.pointer) continue;
    const { outside } = reach(entry.wrapper.getBoundingClientRect(), field.pointer);
    if (outside <= entry.padding && outside < nearest) {
      winner = entry;
      nearest = outside;
    }
  }
  const previous = field.owner;
  field.owner = winner;
  if (previous && previous !== winner) previous.wake();
  winner?.wake();
};

const attach = () => {
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    field.pointer = { x: e.clientX, y: e.clientY };
    arbitrate();
  };
  const leave = () => {
    field.pointer = null;
    arbitrate();
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("scroll", arbitrate, { passive: true, capture: true });
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", arbitrate, { capture: true });
    document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
  };
};

type MagnetProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  /** Distance (px) outside the element where the pull begins. */
  padding?: number;
  /** Higher = weaker pull. */
  strength?: number;
  /** Maximum travel in px. */
  max?: number;
};

export function Magnet({ children, padding = 60, strength = 4, max = 14, className, ...rest }: MagnetProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const label = inner.querySelector<HTMLElement>("[data-magnet-label]");
    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    const k = 150;
    const c = 17;
    let raf = 0;
    let last = 0;

    const target = () => {
      if (field.owner !== entry || !field.pointer) return { x: 0, y: 0 };
      const rect = wrapper.getBoundingClientRect();
      const { dx, dy, outside } = reach(rect, field.pointer);
      const t = Math.min(1, Math.max(0, (outside - padding * 0.4) / (padding * 0.6)));
      const pull = 1 - t * t * (3 - 2 * t);
      let x = (dx / strength) * pull;
      let y = (dy / strength) * pull;
      const len = Math.hypot(x, y);
      if (len > max) {
        x *= max / len;
        y *= max / len;
      }
      return { x, y };
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const goal = target();
      let resting = true;
      for (const key of ["x", "y"] as const) {
        vel[key] += (k * (goal[key] - pos[key]) - c * vel[key]) * dt;
        pos[key] += vel[key] * dt;
        if (Math.abs(goal[key] - pos[key]) > 0.05 || Math.abs(vel[key]) > 0.05) resting = false;
      }
      if (resting) {
        pos.x = goal.x;
        pos.y = goal.y;
      }
      inner.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`;
      if (label) label.style.transform = `translate3d(${(pos.x * 0.5).toFixed(2)}px, ${(pos.y * 0.5).toFixed(2)}px, 0)`;
      if (!resting) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const entry: Entry = { wrapper, padding, wake };
    registry.add(entry);
    if (!detach) detach = attach();

    return () => {
      cancelAnimationFrame(raf);
      registry.delete(entry);
      if (field.owner === entry) field.owner = null;
      if (!registry.size && detach) {
        detach();
        detach = null;
      }
      inner.style.transform = "";
      if (label) label.style.transform = "";
    };
  }, [padding, strength, max]);

  return (
    <span ref={wrapperRef} className={`relative inline-block ${className ?? ""}`} {...rest}>
      <span ref={innerRef} className="block will-change-transform">
        {children}
      </span>
    </span>
  );
}
