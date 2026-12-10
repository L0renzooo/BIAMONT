import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

/**
 * The frame every page shares: skip link, header, main content, footer.
 * Kept under one root element so that on a route change Next has a single
 * node to scroll into view, the top of the page.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div>
      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-[60] rounded-[3px] bg-ink px-4 py-3 text-paper"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
