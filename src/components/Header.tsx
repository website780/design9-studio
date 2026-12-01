"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { brand, nav } from "@/lib/content";
import { go } from "@/lib/nav";
import Roll, { rollIn, rollOut } from "./Roll";

// links: same page → smooth scroll, another page → fade out, then the page (see lib/nav)
export { go };

/**
 * Logo left, MENU right. The links drop down under MENU when the pointer rests on it (a tap or
 * the keyboard opens it on touch screens). The header turns white whenever a dark photograph
 * (any element marked data-header="dark") sits behind it.
 */
export default function Header() {
  const [light, setLight] = useState(true);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const closing = useRef(0);
  const mouse = useRef(false); // the last press came from a mouse (hover already handles it)

  // hover: open on resting over MENU, close a moment after leaving MENU and its links
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closing.current);
    setOpen(true);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setOpen(false), 260);
  };
  useEffect(() => () => clearTimeout(closing.current), []);

  useEffect(() => {
    let raf = 0;
    // whatever sits on top under the header (sections can slide over one another)
    const under = (x: number, y: number) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (ref.current?.contains(el)) continue;
        return (el.closest("[data-header]") as HTMLElement | null)?.dataset.header === "dark";
      }
      return false;
    };
    const check = () => {
      raf = 0;
      setLight(under(60, 34) || under(window.innerWidth - 60, 34));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const id = window.setInterval(queue, 400); // scrubbed scenes change shape between scrolls
    check();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      clearInterval(id);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <header ref={ref} className={`hdr${light ? " is-light" : ""}${open ? " is-open" : ""}`}>
      <a href="/" className="hdr__logo" onClick={(e) => go(e, "/", () => setOpen(false))} aria-label="Design 9 Studio — home">
        <img src={brand.logo} alt="Design 9 Studio" />
      </a>
      <nav className="hdr__nav" aria-label="Main" onPointerLeave={leave}>
        <button
          type="button"
          className="hdr__btn"
          aria-expanded={open}
          aria-controls="hdr-list"
          onPointerEnter={enter}
          onPointerDown={(e) => (mouse.current = e.pointerType === "mouse")}
          onClick={() => {
            if (mouse.current) {
              mouse.current = false;
              setOpen(true);
              return;
            }
            setOpen((o) => !o);
          }}
        >
          Menu
          <span className="hdr__dots" aria-hidden>
            <i />
            <i />
            <i />
            <i />
          </span>
        </button>
        <ul id="hdr-list" className="hdr__list" onPointerEnter={(e) => open && enter(e)}>
          {nav.map((n, i) => (
            <li key={n.href} style={{ "--i": i } as React.CSSProperties}>
              <a
                href={n.href}
                tabIndex={open ? 0 : -1}
                aria-current={n.href === path ? "page" : undefined}
                onClick={(e) => go(e, n.href, () => setOpen(false))}
                onMouseEnter={rollIn}
                onMouseLeave={rollOut}
              >
                <Roll text={n.label} />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
