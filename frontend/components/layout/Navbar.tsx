"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useLogoutMutation, useSessionQuery } from "@/hooks/useAuth";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/contact", label: "Contact" },
];

interface NavbarProps {
  variant?: "transparent" | "light";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function Navbar({ variant = "transparent" }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: user, isLoading } = useSessionQuery();
  const logoutMutation = useLogoutMutation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const isLight = variant === "light" || scrolled || menuOpen;

  const navClasses = isLight
    ? "fixed top-0 inset-x-0 z-50 bg-white/75 backdrop-blur-xl backdrop-saturate-150 border-b border-slate-200/70 shadow-[0_8px_32px_-12px_rgba(49,46,129,0.12)] transition-all duration-300"
    : "fixed top-0 inset-x-0 z-50 border-b border-transparent transition-all duration-300";

  const handleLogout = () => {
    closeMenu();
    logoutMutation.mutate();
  };

  return (
    <nav id={isLight ? "navbar-light" : "navbar"} className={navClasses}>
      <div className="w-10/12 mx-auto flex items-center justify-between px-5 md:px-8 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="CampusFix logo"
            width={40}
            height={40}
            unoptimized
            className="w-10 h-10 object-contain shrink-0"
          />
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
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link transition ${
                  isLight
                    ? isActive
                      ? "text-indigo-600 font-bold"
                      : "hover:text-indigo-600"
                    : isActive
                      ? "text-white font-bold"
                      : "hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop Auth / User Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isLoading ? (
            <div
              className={`h-10 w-44 rounded-full animate-pulse ${
                isLight ? "bg-slate-200/70" : "bg-white/10"
              }`}
              aria-hidden="true"
            />
          ) : user ? (
            <>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
                  isLight
                    ? "bg-slate-100 text-slate-700 border border-slate-200"
                    : "glass text-white/90"
                }`}
              >
                <span className="w-6 h-6 rounded-full btn-primary text-white text-[10px] font-extrabold flex items-center justify-center">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
              </div>

              <Link
                href="/dashboard"
                className="btn-primary px-5 py-2.5 text-sm font-bold text-white rounded-full inline-flex items-center gap-2"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                aria-label="Sign out"
                className={`px-4 py-2.5 text-sm font-bold rounded-full inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 ${
                  isLight
                    ? "bg-white/80 text-slate-700 border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                    : "glass text-white hover:bg-rose-500/20 hover:text-rose-200"
                }`}
              >
                <LogOut size={14} />
                <span>{logoutMutation.isPending ? "..." : "Logout"}</span>
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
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

            {!isLoading && user ? (
              <div className="space-y-3 pt-2 border-t border-white/15">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-full btn-primary text-white text-[11px] font-extrabold flex items-center justify-center">
                    {getInitials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold truncate">{user.name}</p>
                    <p className="text-[11px] opacity-75">{user.role}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex-1 text-center py-2.5 rounded-full btn-primary text-white text-sm inline-flex items-center justify-center gap-1.5"
                  >
                    <LayoutDashboard size={14} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className={`flex-1 text-center py-2.5 rounded-full text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      isLight
                        ? "bg-rose-50 text-rose-600 border border-rose-200"
                        : "glass text-rose-200"
                    }`}
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              </div>
            ) : !isLoading ? (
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
            ) : null}
          </div>
        </div>
      )}
    </nav>
  );
}
