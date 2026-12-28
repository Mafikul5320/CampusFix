import Image from "next/image";
import Link from "next/link";
import {
  Timer, ShieldCheck, Clock, Sparkles,
  GraduationCap, BookOpen, Wrench, Award, UserCog,
  ArrowUp,
} from "lucide-react";
import CopyrightYear from "@/components/layout/CopyrightYear";

const FOOTER_PILLS = [
  { icon: Sparkles, label: "AI photo intake" },
  { icon: Timer, label: "Priority tracking" },
  { icon: ShieldCheck, label: "Fix verification" },
  { icon: Clock, label: "Full audit trail" },
];

const PLATFORM_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/track", label: "Track ticket" },
  { href: "/campus-impact", label: "Campus impact" },
  { href: "/contact", label: "Contact desk" },
];

const ROLE_LINKS = [
  { icon: GraduationCap, label: "Student" },
  { icon: BookOpen, label: "Faculty member" },
  { icon: Award, label: "Campus Support Volunteer" },
  { icon: Wrench, label: "Maintenance staff" },
  { icon: UserCog, label: "Administrator" },
];

const CAPABILITY_LINKS = [
  "AI Photo-to-Ticket Assistant",
  "#NUB Ticket Tracking",
  "Staff Repair Workbench",
  "Ticket-Based Live Chat",
  "Reporter Fix Verification",
  "Volunteer QR Certificates",
];

export default function Footer() {
  return (
    <footer
      id="footer"
      className="relative isolate overflow-hidden bg-white border-t border-slate-200/85 text-slate-600 rounded-t-[2.5rem] shadow-[0_-12px_36px_-24px_rgba(30,58,138,0.12)]"
    >
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C8A24E]/60 to-transparent"
      />
      <div className="max-w-7xl mx-auto px-5 md:px-8 pt-16 md:pt-20">
        {/* Main columns */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="CampusFix logo"
                width={44}
                height={44}
                unoptimized
                className="w-11 h-11 object-contain shrink-0"
              />
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Campus<span className="text-[#1E3A8A]">Fix</span>
              </span>
            </Link>
            <p className="mt-5 text-sm text-slate-500 leading-relaxed max-w-sm">
              University campus problem resolution and volunteer operations. Every reported issue becomes a tracked ticket with clear ownership and verified closure.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {FOOTER_PILLS.map((p) => (
                <li key={p.label} className="ft-pill">
                  <p.icon size={12} strokeWidth={1.75} />
                  {p.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <nav className="lg:col-span-2" aria-label="Platform">
            <h4 className="ft-title">Platform</h4>
            <ul className="space-y-3.5">
              {PLATFORM_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="ft-link">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Roles */}
          <nav className="lg:col-span-3" aria-label="Built for every role">
            <h4 className="ft-title">Built for every role</h4>
            <ul className="space-y-3">
              {ROLE_LINKS.map((r) => (
                <li key={r.label}>
                  <Link href="/#reports" className="ft-link flex items-center gap-2">
                    <span className="ft-ico"><r.icon size={12} strokeWidth={1.75} /></span>
                    {r.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Capabilities */}
          <nav className="sm:col-span-2 lg:col-span-3" aria-label="Capabilities">
            <h4 className="ft-title">Capabilities</h4>
            <ul className="space-y-3.5">
              {CAPABILITY_LINKS.map((c) => (
                <li key={c}><Link href="/features" className="ft-link">{c}</Link></li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 py-8 border-t border-slate-200/80 flex flex-col-reverse md:flex-row items-center justify-between gap-6 text-sm text-slate-500">
          <p className="text-center md:text-left">
            &copy; <CopyrightYear /> CampusFix &middot; University Campus Operations.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-medium">
            <Link href="/about" className="hover:text-[#1E3A8A] transition">About</Link>
            <Link href="/features" className="hover:text-[#1E3A8A] transition">Features</Link>
            <Link href="/contact" className="hover:text-[#1E3A8A] transition">Contact</Link>
            <a href="#" className="ft-top" aria-label="Back to top">
              Back to top <ArrowUp size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
