"use client";
import { scrollToTarget } from "./lenis";
import { useStore } from "./store";

type Router = { push: (href: string, opts?: { scroll?: boolean }) => void };
let router: Router | null = null;
export const setRouter = (r: Router | null) => {
  router = r;
};

/** how long the old page takes to fade out before the next one is shown (ms) */
export const LEAVE_MS = 380;

/**
 * Every internal link goes through here: a link on the same page scrolls smoothly (Lenis); a link
 * to another page fades the current page out first, then changes page (the new one rises in, see
 * Shell). New-tab clicks, external, mail and phone links are left to the browser.
 */
export function go(e: React.MouseEvent | null, href: string, after?: () => void) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
  if (/^(https?:|mailto:|tel:)/.test(href)) return;
  const url = new URL(href, window.location.href);
  e?.preventDefault();
  after?.();
  if (url.pathname === window.location.pathname) {
    scrollToTarget(!url.hash || url.hash === "#top" ? 0 : url.hash);
    return;
  }
  const st = useStore.getState();
  if (!router) {
    window.location.href = url.pathname + url.hash;
    return;
  }
  if (st.page !== "idle") return;
  st.set({ page: "leave" });
  window.setTimeout(() => router?.push(url.pathname + url.hash, { scroll: false }), LEAVE_MS);
}
