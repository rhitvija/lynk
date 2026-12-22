"use client";

import Link from "next/link";
import { useState } from "react";
import AuthControls from "@/components/AuthControls";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#about", label: "About" },
  { href: "/dashboard", label: "Dashboard" },
] as const;

export default function Navbar() {
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = () => setNavOpen(false);

  return (
    <header className="navbar">
      <Link href="/" className="logo" onClick={closeNav}>
        LYNK<span>.</span>
      </Link>

      <nav id="nav" className={navOpen ? "open" : undefined}>
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={closeNav}>
            {link.label}
          </Link>
        ))}
      </nav>

      <AuthControls />

      <button
        type="button"
        className="menu-btn"
        id="menuBtn"
        aria-label="Toggle navigation menu"
        aria-expanded={navOpen}
        aria-controls="nav"
        onClick={() => setNavOpen((open) => !open)}
      >
        ☰
      </button>
    </header>
  );
}
