import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { Bowl } from "@/components/brand/Brand";

type Tone = "solid" | "outline" | "solid-light" | "outline-light";
type Size = "md" | "lg";

const tones: Record<Tone, string> = {
  solid: "bg-ink text-paper hover:bg-black",
  outline: "text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] hover:shadow-[inset_0_0_0_1px_var(--ink)]",
  "solid-light": "bg-on-night text-night hover:bg-white",
  "outline-light":
    "text-on-night shadow-[inset_0_0_0_1px_var(--night-line)] hover:shadow-[inset_0_0_0_1px_var(--on-night)]",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[0.9375rem] gap-3",
  lg: "h-14 px-7 text-[1rem] gap-4",
};

export const actionClass = (tone: Tone = "solid", size: Size = "lg", extra = "") =>
  [
    "group/action relative inline-flex select-none items-center justify-between rounded-[3px] font-medium tracking-[-0.01em]",
    "transition-[background-color,box-shadow,color] duration-300 ease-brand",
    "focus-visible:outline-offset-[3px]",
    tones[tone],
    sizes[size],
    extra,
  ].join(" ");

/**
 * The cue: the mark's bowl. On hover it travels out to the right while a
 * second one arrives from the left, suggesting forward movement without
 * resorting to an arrow.
 */
function Cue() {
  return (
    <span aria-hidden="true" className="relative block h-3 w-[6px] overflow-hidden">
      <Bowl className="absolute inset-0 h-3 w-[6px] transition-transform duration-500 ease-brand group-hover/action:translate-x-[180%]" />
      <Bowl className="absolute inset-0 h-3 w-[6px] -translate-x-[180%] transition-transform duration-500 ease-brand group-hover/action:translate-x-0" />
    </span>
  );
}

type Common = { children: ReactNode; tone?: Tone; size?: Size; cue?: boolean; className?: string };

export function ActionLink({
  children,
  tone,
  size,
  cue = true,
  className,
  href = "#",
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <Link href={href} className={actionClass(tone, size, className)} {...rest}>
      <span data-magnet-label className="block">
        {children}
      </span>
      {cue ? <Cue /> : null}
    </Link>
  );
}

export function ActionButton({
  children,
  tone,
  size,
  cue = true,
  className,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={actionClass(tone, size, `${className ?? ""} disabled:opacity-50`)} {...rest}>
      <span data-magnet-label className="block">
        {children}
      </span>
      {cue ? <Cue /> : null}
    </button>
  );
}

/** Inline text link with a drawn underline that retracts and redraws on hover. */
export function TextLink({
  children,
  className,
  href = "#",
  ...rest
}: { children: ReactNode; className?: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <Link
      href={href}
      className={`group/link relative inline-flex items-center gap-2.5 pb-1 font-medium tracking-[-0.01em] ${className ?? ""}`}
      {...rest}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px origin-right bg-current transition-transform duration-500 ease-brand group-hover/link:scale-x-0"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-current transition-transform delay-150 duration-500 ease-brand group-hover/link:scale-x-100"
      />
    </Link>
  );
}
