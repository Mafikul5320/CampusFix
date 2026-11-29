"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#features", label: "Features" },
  { href: "/#contact", label: "Contact" },
];

interface NavbarProps {
  variant?: "transparent" | "light";
}

export default function Navbar({ variant = "transparent" }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const isLight = variant === "light";

  const navClasses = isLight
    ? "fixed top-0 inset-x-0 z-50 bg-white/70 backdrop-blur-xl backdrop-saturate-150 border-b border-slate-200/70 shadow-[0_8px_32px_-12px_rgba(49,46,129,0.12)] transition-all duration-300"
    : `fixed top-0 inset-x-0 z-50 border-b border-transparent ${scrolled || menuOpen ? "scrolled" : ""}`;

  return (
    <nav id={isLight ? "navbar-light" : "navbar"} className={navClasses}>
      <div className="w-10/12 mx-auto flex items-center justify-between px-5 md:px-8 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl text-white font-bold text-lg btn-primary">
            C
          </div>
          <span
            className={`text-xl font-extrabold tracking-tight ${
              isLight ? "text-slate-900" : "text-white"
            }`}
          >
            Campus
            <span className={isLight ? "text-gradient-dark" : "text-gradient"}>
              Fix
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div
          className={`hidden md:flex items-center gap-9 text-sm font-semibold ${
            isLight ? "text-slate-600" : "text-white/80"
          }`}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link transition ${
                isLight ? "hover:text-indigo-600" : "hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className={
              isLight
                ? "px-5 py-2.5 text-sm font-bold text-slate-700 rounded-full bg-white/80 border border-slate-200/90 shadow-xs hover:border-indigo-300 hover:text-indigo-600 transition"
                : "px-5 py-2.5 text-sm font-bold text-white rounded-full glass hover:bg-white/20 transition"
            }
          >
            Login
          </Link>
          <Link
            href="/register"
            className="btn-primary px-5 py-2.5 text-sm font-bold text-white rounded-full"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className={
            isLight
              ? "md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-white/80 border border-slate-200 text-slate-700 hover:text-indigo-600 transition"
              : "md:hidden w-10 h-10 flex items-center justify-center rounded-xl glass text-white"
          }
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden px-5 pb-5">
          <div
            className={
              isLight
                ? "rounded-2xl p-5 flex flex-col gap-4 bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-xl text-slate-800 font-semibold"
                : "glass rounded-2xl p-5 flex flex-col gap-4 text-white font-semibold"
            }
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={isLight ? "hover:text-indigo-600 transition" : ""}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex gap-3 pt-2">
              <Link
                href="/login"
                onClick={closeMenu}
                className={
                  isLight
                    ? "flex-1 text-center py-2.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200"
                    : "flex-1 text-center py-2.5 rounded-full glass"
                }
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className="flex-1 text-center py-2.5 rounded-full btn-primary text-white"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
