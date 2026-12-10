"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "@/components/brand/Brand";
import { ActionLink } from "@/components/ui/Action";
import { Magnet } from "@/components/motion/Magnet";
import { company, CONTACT_HREF, navigation, type NavKey } from "@/lib/site";
import { goTo, parseHref } from "@/lib/scroll";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const pathname = usePathname();
  // Every item is a page of its own: the one matching the route is current.
  const active: NavKey | null = navigation.find((n) => n.page === pathname)?.label ?? null;
  const [open, setOpen] = useState(false);

  /* --- Scroll state and theme over dark sections ---------------------------- */
  useGSAP(
    () => {
      const header = headerRef.current!;
      let lastY = window.scrollY;

      const onScroll = () => {
        const y = window.scrollY;
        header.dataset.scrolled = y > 24 ? "true" : "false";
        // Hide while reading downwards, return as soon as the visitor scrolls up.
        if (header.dataset.menu !== "open") {
          header.dataset.hidden = y > 480 && y > lastY + 2 ? "true" : y < lastY - 2 || y < 480 ? "false" : header.dataset.hidden;
        }
        lastY = y;
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      // Query the whole document: selector text inside this context would
      // otherwise be scoped to the header and find nothing.
      const darks = Array.from(document.querySelectorAll<HTMLElement>("[data-header-theme='dark']"));
      // A trigger can toggle while it is being created (arriving mid-page),
      // so the list must exist before the first create() call.
      const darkTriggers: ScrollTrigger[] = [];
      darks.forEach((el) =>
        darkTriggers.push(ScrollTrigger.create({
          trigger: el,
          start: () => `top top+=${header.offsetHeight / 2}`,
          end: () => `bottom top+=${header.offsetHeight / 2}`,
          onToggle: (self) => {
            const anyActive = darkTriggers.some((t) => t !== self && t.isActive) || self.isActive;
            header.dataset.theme = anyActive ? "dark" : "light";
          },
        })),
      );

      return () => window.removeEventListener("scroll", onScroll);
    },
    { scope: headerRef },
  );

  /* --- Arriving with a hash (/services#…) --------------------------------- */
  // The router scrolls before sections have measured themselves and before
  // ScrollTrigger has added pin spacing, so land again once layout settles.
  // (Opening a page at the top is Next's job: see data-scroll-behavior on
  // <html> in the root layout.)
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || id === "top" || id === "main") return;
    const land = () => document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" });
    let cancelled = false;
    const raf = requestAnimationFrame(() => {
      land();
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (cancelled) return;
        ScrollTrigger.refresh();
        land();
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  /* --- Active indicator glides between links -------------------------------- */
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const placeIndicator = useCallback((animate: boolean) => {
    const indicator = indicatorRef.current;
    const list = listRef.current;
    if (!indicator || !list) return;
    const link = active ? list.querySelector<HTMLElement>(`[data-nav-link="${active}"]`) : null;
    indicator.style.opacity = link ? "1" : "0";
    if (!link) return;
    const x = link.offsetLeft + link.offsetWidth / 2 - indicator.offsetWidth / 2;
    const reduce = window.matchMedia(MQ.reduce).matches;
    gsap.to(indicator, { x, duration: animate && !reduce ? 0.7 : 0, ease: "brand", overwrite: true });
  }, [active]);
  useEffect(() => placeIndicator(true), [placeIndicator]);
  useEffect(() => {
    const onResize = () => placeIndicator(false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => placeIndicator(false));
    return () => window.removeEventListener("resize", onResize);
  }, [placeIndicator]);

  /* --- Mobile menu timeline ------------------------------------------------ */
  useGSAP(
    () => {
      const panel = panelRef.current!;
      const links = panel.querySelectorAll("[data-menu-line]");
      const foot = panel.querySelectorAll("[data-menu-foot]");
      const tl = gsap.timeline({ paused: true, defaults: { ease: "brand" } });
      tl.set(panel, { visibility: "visible" })
        .fromTo(panel, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "swift" })
        .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06 }, 0.28)
        .fromTo(foot, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06 }, 0.5);
      menuTl.current = tl;
    },
    { scope: panelRef },
  );

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    const header = headerRef.current!;
    const tl = menuTl.current;
    const reduce = window.matchMedia(MQ.reduce).matches;
    header.dataset.menu = open ? "open" : "closed";
    if (open) {
      header.dataset.hidden = "false";
      document.documentElement.style.overflow = "hidden";
      if (tl) {
        if (reduce) tl.progress(1).pause();
        else tl.timeScale(1).play();
      }
      const first = panelRef.current?.querySelector<HTMLElement>("a");
      first?.focus({ preventScroll: true });
    } else {
      document.documentElement.style.overflow = "";
      if (tl && tl.progress() > 0) {
        if (reduce) tl.progress(0).pause();
        else tl.timeScale(1.7).reverse();
      }
    }
  }, [open]);

  // Escape closes; Tab stays within the open menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const focusables = [
        toggleRef.current,
        ...Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []),
      ].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.matchMedia(MQ.desktop).matches) close(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  // Targets on the current page scroll in place; other routes are left to
  // the router (which also restores hash positions such as /#about).
  const onNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const { path, hash } = parseHref(href);
    if (path !== pathname) {
      if (open) close(false);
      return;
    }
    e.preventDefault();
    if (open) {
      close(false);
      // Let the scroll lock release before travelling.
      requestAnimationFrame(() => goTo(hash));
    } else {
      goTo(hash);
    }
  };

  return (
    <header
      ref={headerRef}
      data-theme="light"
      data-scrolled="false"
      data-hidden="false"
      data-menu="closed"
      className="site-header group/header fixed inset-x-0 top-0 z-50"
    >
      <div className="header-bar absolute inset-0 -z-10" aria-hidden="true" />
      <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link
          href="/"
          onClick={(e) => onNav(e, "/")}
          className="header-ink relative z-10 -m-2 p-2"
          aria-label="Biamont, home"
          data-intro="header"
        >
          <Lockup className="h-[22px] w-auto md:h-6" title="Biamont" />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block" data-intro="header">
          <ul ref={listRef} className="relative flex items-center gap-1">
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="header-ink pointer-events-none absolute bottom-1.5 left-0 block h-[4px] w-[8px]"
            >
              <svg viewBox="0 0 8 4" className="block h-full w-full fill-current">
                <path d="M0 4A4 4 0 0 1 8 4Z" />
              </svg>
            </span>
            {navigation.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={(e) => onNav(e, item.href)}
                  data-nav-link={item.label}
                  aria-current={active === item.label ? "page" : undefined}
                  className="header-ink relative flex h-11 items-center px-4 text-[0.9375rem] tracking-[-0.01em] opacity-70 transition-opacity duration-300 hover:opacity-100 aria-[current]:opacity-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2" data-intro="header">
          <div className="hidden lg:block">
            <Magnet padding={40} strength={5} max={8}>
              <ActionLink
                href={CONTACT_HREF}
                onClick={(e) => onNav(e, CONTACT_HREF)}
                tone="outline"
                size="md"
                className="header-action"
              >
                Get in touch
              </ActionLink>
            </Magnet>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="header-ink relative z-10 -mr-3 flex h-11 items-center gap-3 px-3 text-[0.9375rem] font-medium lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-5 overflow-hidden">
              <span className="block transition-transform duration-500 ease-brand group-data-[menu=open]/header:-translate-y-full">
                Menu
              </span>
              <span className="absolute left-0 top-full block transition-transform duration-500 ease-brand group-data-[menu=open]/header:-translate-y-full">
                Close
              </span>
            </span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span className="absolute left-0 top-[3px] block h-px w-6 bg-current transition-transform duration-500 ease-brand group-data-[menu=open]/header:translate-y-[3px] group-data-[menu=open]/header:rotate-[20deg]" />
              <span className="absolute left-0 top-[9px] block h-px w-6 bg-current transition-transform duration-500 ease-brand group-data-[menu=open]/header:-translate-y-[3px] group-data-[menu=open]/header:-rotate-[20deg]" />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        ref={panelRef}
        className="invisible fixed inset-0 -z-20 flex flex-col bg-night text-on-night lg:hidden"
        inert={!open}
        aria-hidden={!open}
      >
        <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center pt-[var(--header-h)]">
          <ul className="flex flex-col gap-1">
            {navigation.map((item) => (
              <li key={item.label} className="line-mask">
                <Link
                  data-menu-line
                  href={item.href}
                  onClick={(e) => onNav(e, item.href)}
                  aria-current={active === item.label ? "page" : undefined}
                  className="flex items-baseline justify-between py-1 text-[clamp(2.75rem,13vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.045em] [font-stretch:86%] text-on-night/60 transition-colors aria-[current]:text-on-night"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="wrap grid gap-6 border-t border-night-line pb-8 pt-6 sm:grid-cols-2" data-menu-foot>
          <address className="type-small not-italic text-on-night-muted" data-menu-foot>
            {company.address.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <div data-menu-foot className="sm:justify-self-end sm:self-end">
            <ActionLink href={CONTACT_HREF} onClick={(e) => onNav(e, CONTACT_HREF)} tone="solid-light" size="md">
              Get in touch
            </ActionLink>
          </div>
        </div>
      </div>
    </header>
  );
}
