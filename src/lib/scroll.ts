import { MQ } from "@/lib/gsap";

/** Splits an href such as "/#about" into its route and hash. */
export function parseHref(href: string) {
  const [path, hash = ""] = href.split("#");
  return { path: path || "/", hash: hash ? `#${hash}` : "#top" };
}

/**
 * Scrolls to a section on the current page, honouring reduced motion,
 * and keeps the address bar in step without adding history entries.
 */
export function goTo(hash: string) {
  const id = hash.replace("#", "");
  const el = id === "top" ? document.body : document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia(MQ.reduce).matches;
  if (id === "top") window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(history.state, "", id === "top" ? location.pathname : `${location.pathname}#${id}`);
}
