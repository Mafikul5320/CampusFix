"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  MapPin,
  Send,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import ScrollReveal from "@/components/home/ScrollReveal";
import {
  DEPARTMENT_OPTIONS,
  extractZodFieldErrors,
} from "@/lib/validations/auth.schema";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid campus email"),
  universityId: z.string().trim().optional(),
  department: z.string().trim().optional(),
  topic: z.string().trim().min(1, "Please select a topic"),
  message: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters of detail"),
});

type ContactFormValues = z.infer<typeof contactSchema>;
type FieldErrors = Partial<Record<keyof ContactFormValues, string>>;

const TOPICS = [
  "Role / Staff Account Request",
  "Urgent Facility Escalation",
  "IT / Lab Equipment Support",
  "Login or Profile Assistance",
  "General Campus Feedback",
] as const;

const SUPPORT_DESKS = [
  {
    title: "Campus Facilities & Dispatch",
    hours: "Sun–Thu · 8:30 AM – 5:30 PM",
    scope: "Electrical, HVAC, furniture, plumbing, and classroom upkeep.",
    location: "Admin Block, Ground Floor · Room 104",
  },
  {
    title: "IT, Wi-Fi & Multimedia Desk",
    hours: "Sun–Thu · 9:00 AM – 6:00 PM",
    scope: "Campus Wi-Fi access, lab workstations, and classroom projectors.",
    location: "Academic Tower · Lab Support Hub, Level 4",
  },
  {
    title: "Campus Safety & Utility Desk",
    hours: "24/7 Campus Coverage",
    scope: "Urgent electrical hazards, active water leaks, and emergency shutoffs.",
    location: "Central Utility & Security Control Room",
  },
];

const FAQS = [
  {
    q: "How should I report a broken AC, projector, or Wi-Fi issue?",
    a: "Sign in and report the issue from your dashboard or the AI assistant. CampusFix generates an #NUB ticket code so you can follow progress and chat with assigned staff.",
  },
  {
    q: "How do I become a Campus Support Volunteer?",
    a: "Open your Student & Faculty Portal dashboard and click Apply to Volunteer. Once approved by an administrator, completed fixes count toward Bronze, Silver, and Gold certificates.",
  },
  {
    q: "What if a repair is marked Awaiting Verification, but the issue persists?",
    a: "Open the ticket in your dashboard, click No, Reopen, and describe what still needs fixing. The ticket returns to Reopened for follow-up.",
  },
  {
    q: "Can visitors view campus reports without signing in?",
    a: "Yes. The Recent Campus Reports feed and Track Ticket page display live ticket statuses and audit milestones without exposing private personal information.",
  },
];

export default function ContactContent() {
  const [formData, setFormData] = useState<ContactFormValues>({
    name: "",
    email: "",
    universityId: "",
    department: "",
    topic: TOPICS[0],
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(formData);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    const code = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
    toast.success("Support inquiry prepared! Reference: " + code);
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setFormData({
      name: "",
      email: "",
      universityId: "",
      department: "",
      topic: TOPICS[0],
      message: "",
    });
  };

  return (
    <div className="bg-slate-50">
      {/* Overlapping Contact Workspace */}
      <section className="relative z-20 -mt-24 px-4 md:px-8 max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Support Channels & Emergency Dispatch */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_16px_40px_-20px_rgba(30,58,138,0.16)] p-6 md:p-7 space-y-5">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    Direct Campus Channels
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                    Operations &amp; Help Desks
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    On-campus desk hours and service locations for direct support.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {SUPPORT_DESKS.map((desk) => (
                    <div
                      key={desk.title}
                      className="rounded-2xl border border-slate-100 bg-slate-50/90 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">
                          {desk.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1E3A8A] bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                          <Clock size={10} />
                          {desk.hours}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {desk.scope}
                      </p>

                      <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-0.5">
                        <MapPin size={12} className="text-[#1E3A8A] shrink-0" />
                        <span>{desk.location}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fast Track Ticket CTA Card */}
              <div className="rounded-[2rem] bg-gradient-to-br from-[#1E40AF] via-[#1E3A8A] to-[#172554] border border-[#D4AF37]/40 text-white p-6 md:p-7 relative overflow-hidden shadow-[0_18px_42px_-18px_rgba(30,58,138,0.4)]">
                <div className="grid-pattern absolute inset-0 opacity-35 pointer-events-none" />

                <div className="relative z-10 space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#F3DC9B]">
                    <ShieldAlert size={13} />
                    Reporting a Broken Facility?
                  </div>
                  <h3 className="text-lg font-extrabold">
                    Submit a trackable ticket instead
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    Maintenance issues logged inside your Dashboard get an
                    automatic #NUB code, live technician assignment, and repair
                    verification.
                  </p>
                  <Link
                    href="/dashboard/tickets/new"
                    className="bg-white text-[#1E3A8A] hover:bg-slate-50 mt-2 px-5 py-2.5 rounded-full text-xs font-extrabold inline-flex items-center gap-2 shadow-sm transition active:scale-[0.98]"
                  >
                    <Ticket size={14} />
                    <span>Open Ticket Portal</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Interactive Inquiry Form */}
            <div className="lg:col-span-7 bg-white/95 rounded-[2rem] border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_16px_40px_-20px_rgba(30,58,138,0.16)] p-6 sm:p-8 md:p-10">
              {submittedRef ? (
                <div className="py-10 text-center space-y-5">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={30} />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-100">
                      Reference #{submittedRef}
                    </span>
                    <h3 className="text-2xl font-extrabold text-slate-900 pt-2">
                      Message Received, {formData.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      Your <b>{formData.topic}</b> inquiry has been formatted for
                      our campus operations desk. For active classroom or lab
                      repairs, also log a live ticket in your dashboard.
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                      href="/dashboard"
                      className="btn-primary px-6 py-3 rounded-full text-xs font-extrabold text-white inline-flex items-center gap-2"
                    >
                      <span>Go to Dashboard</span>
                      <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-3 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-extrabold text-slate-700 transition cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6 pb-4 border-b border-slate-100">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                      Admin &amp; Account Desk
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
                      Send an Operations Inquiry
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Need staff role onboarding, account verification, or urgent
                      escalation? Write to the operations team below.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-extrabold text-slate-700 block mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Rafiqul Islam"
                          value={formData.name}
                          onChange={(e) => updateField("name", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                        />
                        {fieldErrors.name && (
                          <p className="text-rose-500 font-semibold mt-1">
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="font-extrabold text-slate-700 block mb-1.5">
                          Campus Email *
                        </label>
                        <input
                          type="email"
                          placeholder="name@nub.edu.bd"
                          value={formData.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                        />
                        {fieldErrors.email && (
                          <p className="text-rose-500 font-semibold mt-1">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-extrabold text-slate-700 block mb-1.5">
                          University / Staff ID (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., 41250102654"
                          value={formData.universityId ?? ""}
                          onChange={(e) =>
                            updateField("universityId", e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                        />
                      </div>

                      <div>
                        <label className="font-extrabold text-slate-700 block mb-1.5">
                          Department
                        </label>
                        <div className="relative">
                          <Building2
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                          <select
                            value={formData.department ?? ""}
                            onChange={(e) =>
                              updateField("department", e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                          >
                            <option value="">Select Department</option>
                            {DEPARTMENT_OPTIONS.map((dept) => (
                              <option key={dept} value={dept}>
                                {dept}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="font-extrabold text-slate-700 block mb-1.5">
                        Inquiry Topic *
                      </label>
                      <select
                        value={formData.topic}
                        onChange={(e) => updateField("topic", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                      >
                        {TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-extrabold text-slate-700 block mb-1.5">
                        Message Details *
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Describe your request, building/room, or ticket code (#NUB-...) if applicable..."
                        value={formData.message}
                        onChange={(e) => updateField("message", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:border-[#1E3A8A] focus:ring-4 focus:ring-blue-900/10"
                      />
                      {fieldErrors.message && (
                        <p className="text-rose-500 font-semibold mt-1">
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="submit"
                        className="btn-primary px-7 py-3.5 rounded-xl text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Send size={15} />
                        <span>Submit Support Message</span>
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="py-20 md:py-24 px-4 md:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-50 text-[#1E3A8A] border border-blue-100 mb-3">
            <HelpCircle size={13} />
            Quick Answers
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked{" "}
            <span className="text-[#1E3A8A]">Questions</span>
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="vis-card overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-extrabold text-slate-900">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[#1E3A8A] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
