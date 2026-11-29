import {
  MapPin,
  Camera,
  Flag,
  Route,
  UserCheck,
  Copy,
  Timer,
  TrendingUp,
  MessageSquare,
  Images,
  Bell,
  ShieldCheck,
  RotateCcw,
  Star,
  ChevronRight,
  Clock,
  Monitor,
  Building2,
  Image as ImageIcon,
  Zap,
  Droplets,
  Briefcase,
  ArrowRight,
  TriangleAlert,
  Wrench,
  Send,
  Check,
  Circle,
  type LucideIcon,
} from "lucide-react";
import ScrollReveal from "@/components/home/ScrollReveal";

const LIFECYCLE = [
  { label: "Open",        color: "bg-sky-500" },
  { label: "Triaged",     color: "bg-violet-500" },
  { label: "Assigned",    color: "bg-indigo-500" },
  { label: "In Progress", color: "bg-amber-500" },
  { label: "Resolved",    color: "bg-teal-500" },
  { label: "Verified",    color: "", hot: true },
  { label: "Closed",      color: "bg-emerald-500" },
];

const AUDIT = [
  { time: "10:00 AM", label: "Student reported problem", border: "border-indigo-500", text: "text-indigo-600" },
  { time: "10:15 AM", label: "Manager assigned Staff A", border: "border-indigo-500", text: "text-indigo-600" },
  { time: "10:30 AM", label: "Staff started work",       border: "border-sky-500",    text: "text-sky-600" },
  { time: "01:00 PM", label: "Staff marked as Resolved", border: "border-sky-500",    text: "text-sky-600" },
  { time: "01:30 PM", label: "Student verified",         border: "border-emerald-500",text: "text-emerald-600" },
  { time: "01:35 PM", label: "Ticket closed",            border: "border-emerald-500",text: "text-emerald-600", filled: true },
];

interface StepItem {
  eyebrow: string;
  title: string;
  text: string;
  chips: { icon: LucideIcon; label: string }[];
  side: "left" | "right";
  visual: "step1" | "step2" | "step3" | "step4" | "step5";
}

const STEPS: StepItem[] = [
  {
    eyebrow: "Step 01 · Report",
    title: "Report once. Get a trackable ticket.",
    text: "Pick the category, building, floor and room, set a priority and attach a photo. CampusFix creates a unique Ticket ID the moment you submit.",
    chips: [
      { icon: MapPin, label: "Category & location" },
      { icon: Camera, label: "Photo evidence" },
      { icon: Flag,   label: "Low → Critical" },
    ],
    side: "right",
    visual: "step1",
  },
  {
    eyebrow: "Step 02 · Route & assign",
    title: "Routed to the right department, automatically.",
    text: "Category and location decide which department owns the problem. The manager then assigns a responsible staff member, or reassigns when needed.",
    chips: [
      { icon: Route,     label: "Smart routing" },
      { icon: UserCheck, label: "Staff assignment" },
      { icon: Copy,      label: "Duplicate detection" },
    ],
    side: "left",
    visual: "step2",
  },
  {
    eyebrow: "Step 03 · SLA & escalation",
    title: "The clock starts the moment it's assigned.",
    text: "Every category has a resolution time based on priority. If the SLA runs out, the ticket is marked as breached and escalates on its own.",
    chips: [
      { icon: Timer,      label: "SLA countdown" },
      { icon: TrendingUp, label: "Auto escalation" },
    ],
    side: "right",
    visual: "step3",
  },
  {
    eyebrow: "Step 04 · Work & communicate",
    title: "Talk directly to the person fixing it.",
    text: "Each ticket has its own live chat between the reporter and the assigned staff. Share photos, ask for details and follow the work, all saved as conversation history.",
    chips: [
      { icon: MessageSquare, label: "Ticket-based chat" },
      { icon: Images,        label: "Photo evidence" },
      { icon: Bell,          label: "Status updates" },
    ],
    side: "left",
    visual: "step4",
  },
  {
    eyebrow: "Step 05 · Verify & close",
    title: "Closed only when you say it's fixed.",
    text: "Staff mark the ticket as Resolved and submit evidence. The reporter then verifies the result. If it isn't fixed, one tap reopens the ticket and the staff work on it again.",
    chips: [
      { icon: ShieldCheck, label: "Reporter verification" },
      { icon: RotateCcw,   label: "Reopen" },
      { icon: Star,        label: "Feedback" },
    ],
    side: "right",
    visual: "step5",
  },
];

function Step1Visual() {
  return (
    <div className="relative">
      <div className="vis-glow bg-indigo-400/25" />
      <div className="vis-card p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold tracking-wider text-slate-400">TICKET #NUB-1025</span>
          <span className="pill bg-sky-50 text-sky-600 border-sky-200">Open</span>
        </div>
        <h4 className="text-lg font-bold text-slate-900">Room 304 Projector Problem</h4>
        <p className="text-sm text-slate-500 mt-1 leading-relaxed">
          Projector shows no signal during the morning lecture.
        </p>
        <div className="grid grid-cols-2 gap-3 mt-5">
          <div className="field">
            <span className="block text-[.65rem] font-bold uppercase tracking-widest text-slate-400 mb-1">Category</span>
            <b className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Monitor size={14} className="text-indigo-500" /> Projector
            </b>
          </div>
          <div className="field">
            <span className="block text-[.65rem] font-bold uppercase tracking-widest text-slate-400 mb-1">Priority</span>
            <b className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Circle size={8} className="fill-amber-400 text-amber-400" /> Medium
            </b>
          </div>
          <div className="field col-span-2">
            <span className="block text-[.65rem] font-bold uppercase tracking-widest text-slate-400 mb-1">Location</span>
            <b className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Building2 size={14} className="text-indigo-500" /> Building A · Floor 3 · Room 304
            </b>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500">
          <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-indigo-500 flex items-center justify-center">
            <ImageIcon size={16} />
          </span>
          1 photo attached
        </div>
      </div>
    </div>
  );
}

function Step2Visual() {
  return (
    <div className="relative">
      <div className="vis-glow bg-violet-400/25" />
      <div className="vis-card p-5 md:p-6">
        <p className="text-xs font-bold tracking-wider text-slate-400 mb-4">DEPARTMENT ROUTING</p>
        <div className="space-y-3">
          <div className="route route-active">
            <span className="font-semibold text-indigo-800 flex items-center gap-2">
              <Monitor size={14} className="text-indigo-500" /> Projector problem
            </span>
            <ArrowRight size={14} className="text-indigo-400 shrink-0" />
            <span className="font-bold text-indigo-800 text-right">ICT Department</span>
          </div>
          <div className="route">
            <span className="font-semibold text-slate-600 flex items-center gap-2">
              <Zap size={14} className="text-slate-400" /> Electrical problem
            </span>
            <ArrowRight size={14} className="text-slate-300 shrink-0" />
            <span className="font-bold text-slate-700 text-right">Electrical / Maintenance</span>
          </div>
          <div className="route">
            <span className="font-semibold text-slate-600 flex items-center gap-2">
              <Droplets size={14} className="text-slate-400" /> Water leakage
            </span>
            <ArrowRight size={14} className="text-slate-300 shrink-0" />
            <span className="font-bold text-slate-700 text-right">Plumbing / Maintenance</span>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 border border-indigo-100 px-4 py-3">
          <span className="w-9 h-9 rounded-xl btn-primary text-white flex items-center justify-center shrink-0">
            <Briefcase size={15} />
          </span>
          <div className="text-sm">
            <p className="font-bold text-slate-900 leading-tight">Manager assigns staff</p>
            <p className="text-slate-500 text-xs">ICT Department · Ticket #NUB-1025</p>
          </div>
          <span className="ml-auto pill bg-indigo-100 text-indigo-600 border-indigo-200">Assigned</span>
        </div>
      </div>
    </div>
  );
}

function Step3Visual() {
  return (
    <div className="relative">
      <div className="vis-glow bg-amber-400/25" />
      <div className="vis-card p-5 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold tracking-wider text-slate-400">TIME REMAINING</span>
          <span className="pill bg-amber-50 text-amber-600 border-amber-200 gap-1">
            <TriangleAlert size={11} /> SLA warning
          </span>
        </div>
        <p className="text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">00:24:10</p>
        <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full w-[80%] rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-orange-500" />
        </div>
        <p className="text-xs text-slate-400 mt-2">Critical issue · 2 hour SLA</p>
        <div className="grid grid-cols-4 gap-2 mt-5">
          {[
            ["2h", "Critical"],
            ["4h", "Cleaning"],
            ["8h", "Plumbing"],
            ["24h", "IT"],
          ].map(([t, l]) => (
            <div key={l} className="sla-tile">
              <b className="block text-base font-extrabold text-slate-900 leading-tight">{t}</b>
              <span className="text-[.65rem] font-semibold text-slate-400">{l}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-1 text-xs font-bold">
          <span className="esc esc-on"><Wrench size={12} /> Staff</span>
          <ChevronRight size={10} className="text-slate-300" />
          <span className="esc"><Briefcase size={12} /> Manager</span>
          <ChevronRight size={10} className="text-slate-300" />
          <span className="esc"><ShieldCheck size={12} /> Admin</span>
        </div>
      </div>
    </div>
  );
}

function Step4Visual() {
  return (
    <div className="relative">
      <div className="vis-glow bg-sky-400/25" />
      <div className="vis-card overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <span className="relative w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-white flex items-center justify-center shrink-0">
            <Wrench size={15} />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">Staff · ICT Department</p>
            <p className="text-xs text-slate-400">Ticket #NUB-1025 · In Progress</p>
          </div>
          <span className="ml-auto pill bg-amber-50 text-amber-600 border-amber-200">In Progress</span>
        </div>
        <div className="p-5 space-y-3 text-sm">
          <div className="flex justify-start">
            <p className="bubble bubble-in">The projector still shows no signal.</p>
          </div>
          <div className="flex justify-end">
            <p className="bubble bubble-out">On my way. Checking the HDMI port now.</p>
          </div>
          <div className="flex justify-end">
            <div className="bubble bubble-out flex items-center gap-3 !py-2.5">
              <span className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <ImageIcon size={16} />
              </span>
              <span className="text-xs leading-tight font-semibold">
                hdmi-port.jpg<br />
                <span className="font-normal opacity-80">Evidence</span>
              </span>
            </div>
          </div>
          <div className="flex justify-start">
            <p className="bubble bubble-in">Thanks, I&apos;ll verify once it&apos;s done.</p>
          </div>
        </div>
        <div className="mx-5 mb-5 flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 pl-4 pr-1.5 py-1.5 text-sm text-slate-400">
          Write a message
          <span className="ml-auto w-9 h-9 rounded-full btn-primary text-white flex items-center justify-center">
            <Send size={13} />
          </span>
        </div>
      </div>
    </div>
  );
}

function Step5Visual() {
  return (
    <div className="relative">
      <div className="vis-glow bg-emerald-400/25" />
      <div className="vis-card p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold tracking-wider text-slate-400">TICKET #NUB-1025</span>
          <span className="pill bg-teal-50 text-teal-600 border-teal-200">Resolved</span>
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-slate-50 border border-slate-100 p-4">
          <span className="w-9 h-9 shrink-0 rounded-xl bg-white border border-slate-200 text-indigo-500 flex items-center justify-center">
            <Wrench size={15} />
          </span>
          <div className="text-sm">
            <p className="font-bold text-slate-900 leading-tight">Staff submitted resolution</p>
            <p className="text-slate-500 text-xs mt-1 leading-relaxed">
              HDMI cable replaced and projector tested. Evidence photo attached.
            </p>
          </div>
        </div>
        <p className="text-sm font-bold text-slate-900 mt-5 mb-3">Is the problem fixed?</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-3">
              <Check size={14} />
            </span>
            <p className="text-sm font-bold text-emerald-900 leading-tight">Yes, verified</p>
            <p className="text-xs text-emerald-700/80 mt-1 flex items-center gap-1">
              Verified <ArrowRight size={10} /> Closed
            </p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <span className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center mb-3">
              <RotateCcw size={13} />
            </span>
            <p className="text-sm font-bold text-rose-900 leading-tight">Not fixed</p>
            <p className="text-xs text-rose-700/80 mt-1">Reopened, staff works again</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const VISUALS: Record<StepItem["visual"], React.ReactNode> = {
  step1: <Step1Visual />,
  step2: <Step2Visual />,
  step3: <Step3Visual />,
  step4: <Step4Visual />,
  step5: <Step5Visual />,
};

export default function HowItWorksSection() {
  return (
    <section id="about" className="relative overflow-hidden py-24 md:py-32">
      {/* Decorative glows */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[46rem] h-[22rem] rounded-full bg-indigo-200/40 blur-[110px] -z-10" />
      <div className="absolute top-1/2 -right-32 w-[26rem] h-[26rem] rounded-full bg-cyan-200/40 blur-[110px] -z-10" />
      <div className="absolute bottom-0 -left-32 w-[26rem] h-[26rem] rounded-full bg-violet-200/40 blur-[110px] -z-10" />

      <div className="px-4 md:px-8 max-w-7xl mx-auto">
        {/* Heading */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-12">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[.25em] uppercase text-indigo-600 mb-5">
            <span className="w-6 h-px bg-indigo-400" /> How it works <span className="w-6 h-px bg-indigo-400" />
          </p>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Every problem gets a ticket, an owner and a{" "}
            <span className="text-gradient-dark">deadline</span>
          </h2>
          <p className="text-slate-500 mt-5 leading-relaxed">
            CampusFix carries each campus problem through assignment, SLA tracking, live chat and reporter verification, until it is truly fixed.
          </p>
        </ScrollReveal>

        {/* Lifecycle strip */}
        <ScrollReveal className="mb-20 md:mb-24 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          <div className="flex md:justify-center">
            <ol className="flex items-center gap-2 shrink-0 p-2 rounded-full bg-white/80 border border-slate-200/80 shadow-lg shadow-slate-200/60 backdrop-blur">
              {LIFECYCLE.map((s, i) => (
                <li key={s.label} className="flex items-center gap-2">
                  {i > 0 && <ChevronRight size={10} className="text-slate-300 shrink-0" />}
                  <span className={`chip-step ${s.hot ? "chip-step-hot" : ""}`}>
                    {!s.hot && <span className={`w-1.5 h-1.5 rounded-full ${s.color}`} />}
                    {s.hot && <ShieldCheck size={11} />}
                    {s.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </ScrollReveal>

        {/* Timeline */}
        <div className="relative">
          <div className="tl-line absolute left-5 md:left-1/2 top-0 bottom-0 w-px md:-translate-x-1/2" />

          <ol className="space-y-16 md:space-y-28">
            {STEPS.map((step, i) => {
              const isFinal = i === STEPS.length - 1;
              const isLeft = step.side === "left";
              return (
                <ScrollReveal
                  as="li"
                  key={step.eyebrow}
                  className="relative grid md:grid-cols-2 md:gap-x-28 gap-y-8 items-center pl-14 md:pl-0"
                >
                  <span className={`tl-node ${isFinal ? "tl-node-final" : ""}`}>
                    {isFinal ? <Check size={16} /> : i + 1}
                  </span>

                  {/* Text side */}
                  <div className={isLeft ? "md:order-2 md:text-left" : "md:text-right"}>
                    <p className="text-[.72rem] font-extrabold uppercase tracking-[.2em] text-indigo-600 mb-3">
                      {step.eyebrow}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
                      {step.title}
                    </h3>
                    <p className={`text-slate-500 leading-relaxed mb-5 max-w-[34rem] ${isLeft ? "" : "md:ml-auto"}`}>
                      {step.text}
                    </p>
                    <div className={`flex flex-wrap gap-2 ${isLeft ? "" : "md:justify-end"}`}>
                      {step.chips.map((c) => (
                        <span
                          key={c.label}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                          <c.icon size={12} className="text-indigo-500" />
                          {c.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Visual side */}
                  <div className={isLeft ? "md:order-1" : ""}>
                    {VISUALS[step.visual]}
                  </div>
                </ScrollReveal>
              );
            })}
          </ol>
        </div>

        {/* Audit trail */}
        <ScrollReveal className="mt-24 md:mt-32 rounded-[2rem] bg-white border border-slate-200/80 shadow-[0_40px_90px_-40px_rgba(49,46,129,.35)] p-6 md:p-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-10">
            <div>
              <p className="text-[.72rem] font-extrabold uppercase tracking-[.2em] text-indigo-600 mb-2 flex items-center gap-1.5">
                <Clock size={12} /> Audit trail
              </p>
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                Every step stays on the record
              </h3>
            </div>
            <p className="text-sm text-slate-500 max-w-sm">
              Each important action is logged, so the full life of a ticket can be traced from report to closure.
            </p>
          </div>

          <div className="relative">
            <div className="hidden lg:block absolute top-[7px] left-[8%] right-[8%] h-px bg-gradient-to-r from-indigo-200 via-sky-300 to-emerald-300" />
            <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-8">
              {AUDIT.map((a) => (
                <li key={a.time} className="text-center">
                  <span
                    className={`relative block w-3.5 h-3.5 rounded-full ${a.filled ? "bg-emerald-500" : "bg-white"} border-[3px] ${a.border} mx-auto mb-4`}
                  />
                  <p className={`text-xs font-bold ${a.text}`}>{a.time}</p>
                  <p className="text-sm text-slate-600 mt-1 leading-snug">{a.label}</p>
                </li>
              ))}
            </ol>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
