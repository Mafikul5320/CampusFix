import Image from "next/image";
import Link from "next/link";
import {
  Timer, TrendingUp, ShieldCheck, Clock,
  GraduationCap, BookOpen, Wrench, Briefcase, UserCog,
  ArrowUp,
} from "lucide-react";
import CopyrightYear from "@/components/layout/CopyrightYear";

const FOOTER_PILLS = [
  { icon: Timer,      label: "SLA tracking" },
  { icon: TrendingUp, label: "Auto escalation" },
  { icon: ShieldCheck,label: "Role-based access" },
  { icon: Clock,      label: "Audit trail" },
];

const PLATFORM_LINKS = [
  { href: "/",              label: "Home" },
  { href: "/about",         label: "About" },
  { href: "/features",      label: "Features" },
  { href: "/track",         label: "Track progress" },
  { href: "/campus-impact", label: "Better campus" },
  { href: "/contact",       label: "Contact & support" },
];

const ROLE_LINKS = [
  { icon: GraduationCap, label: "Student" },
  { icon: BookOpen,      label: "Teacher" },
  { icon: Wrench,        label: "Maintenance staff" },
  { icon: Briefcase,     label: "Department manager" },
  { icon: UserCog,       label: "System administrator" },
];

const CAPABILITY_LINKS = [
  "Smart department routing",
  "SLA & auto escalation",
  "Ticket-based live chat",
  "Reporter verification",
  "Recurring problem detection",
  "Audit trail",
];

export default function Footer() {
  return (
    <footer id="footer" className="relative isolate overflow-hidden bg-ink text-slate-400 rounded-t-[2.5rem]">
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
              <span className="text-2xl font-extrabold text-white tracking-tight">Campus<span className="text-gradient">Fix</span></span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed max-w-sm">
              University campus problem resolution and operations management. Every problem becomes a trackable ticket with an owner, a deadline and a verified finish.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {FOOTER_PILLS.map((p) => (
                <li key={p.label} className="ft-pill">
                  <p.icon size={12} />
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
                    <span className="ft-ico"><r.icon size={12} /></span>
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
        <div className="mt-12 py-8 border-t border-white/10 flex flex-col-reverse md:flex-row items-center justify-between gap-6 text-sm">
          <p className="text-center md:text-left">
            &copy; <CopyrightYear /> CampusFix. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-medium">
            <Link href="/about" className="hover:text-white transition">About</Link>
            <Link href="/features" className="hover:text-white transition">Features</Link>
            <Link href="/contact" className="hover:text-white transition">Contact</Link>
            <a href="#" className="ft-top" aria-label="Back to top">
              Back to top <ArrowUp size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
