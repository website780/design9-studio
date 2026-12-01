"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { getLenis, runScrollGates, scrollToTarget, setLenis } from "@/lib/lenis";
import { setRouter } from "@/lib/nav";
import { useStore } from "@/lib/store";
import { useReveals } from "@/lib/useReveals";
import Loader from "./Loader";
import Cursor from "./Cursor";
import Header from "./Header";
import Footer from "./Footer";

/**
 * Everything every page shares: smooth scrolling (Lenis), the loader on the first visit, the
 * cursor, header and footer, and the soft fade between pages (the header stays put).
 */
export default function Shell({ children }: { children: React.ReactNode }) {
  const ready = useStore((s) => s.ready);
  const page = useStore((s) => s.page);
  const pathname = usePathname();
  const router = useRouter();
  useReveals(ready, pathname);

  useEffect(() => {
    setRouter(router);
    return () => setRouter(null);
  }, [router]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let lenis: Lenis | null = null;
    if (!prefersReducedMotion()) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, virtualScroll: (d) => runScrollGates(d) });
      lenis.on("scroll", ScrollTrigger.update);
      lenis.stop();
      setLenis(lenis);
      if (process.env.NODE_ENV !== "production") {
        // dev-only handles for testing in the browser console
        Object.assign(window, { __lenis: lenis, __store: useStore });
      }
    }
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // late-loading images and accordions change the page height → re-measure (debounced)
    let lastH = 0;
    let to = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h;
      clearTimeout(to);
      to = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(document.querySelector("main")!);

    return () => {
      ro.disconnect();
      clearTimeout(to);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!ready) {
      html.classList.add("is-loading");
      getLenis()?.stop();
      return;
    }
    html.classList.remove("is-loading");
    getLenis()?.start();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [ready]);

  // a new page: start it at the top (or at its #section), re-measure, then let it rise in
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const l = getLenis();
    if (l) l.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    ScrollTrigger.refresh();
    const hash = window.location.hash;
    const st = useStore.getState();
    const left = st.page === "leave";
    const a = window.setTimeout(() => {
      if (left) useStore.getState().set({ page: "enter" });
      if (hash) scrollToTarget(hash);
    }, 60);
    const b = window.setTimeout(() => useStore.getState().set({ page: "idle" }), left ? 1000 : 0);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [pathname]);

  return (
    <div className={`site${page === "idle" ? "" : ` is-${page}`}`}>
      <Loader />
      <Cursor />
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
