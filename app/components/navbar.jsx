'use client';

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { resolveNavHref, resolveScopedValue, toggleScopedMenu } from "@/utils/nav-state";

const NAV_ITEMS = [
  { href: "#about", label: "ABOUT" },
  { href: "#experience", label: "EXPERIENCE" },
  { href: "#projects", label: "PROJECTS" },
  { href: "#skills", label: "SKILLS" },
  { href: "#education", label: "EDUCATION" },
  { href: "#contact", label: "CONTACT" },
];

function Navbar() {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({ pathname, value: false });
  const [activeState, setActiveState] = useState({ pathname, value: "" });

  const menuOpen = resolveScopedValue(menuState, pathname, false);
  const activeId = resolveScopedValue(activeState, pathname, "");

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveState({ pathname, value: entry.target.id });
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuState({ pathname, value: false });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, pathname]);

  const isHome = pathname === "/";

  return (
    <header className="voyage-header">
      <a className="brand" href={resolveNavHref("#hero", isHome, { isBrand: true })}><b>ADITYA</b>&nbsp;MALKAR</a>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="voyage-nav"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMenuState((prev) => toggleScopedMenu(prev, pathname))}
      >
        MENU
      </button>
      <nav id="voyage-nav" className={`main${menuOpen ? " openv" : ""}`}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={resolveNavHref(item.href, isHome)}
            className={activeId === item.href.slice(1) ? "active" : undefined}
            onClick={() => setMenuState({ pathname, value: false })}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
