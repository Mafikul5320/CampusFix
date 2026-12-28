"use client";

import {
  Bot,
  Home,
  ListChecks,
  MessageSquare,
  Ticket,
  User,
} from "lucide-react";
import { openCampusFixAiWidget } from "@/components/ai/FloatingAiWidget";
import { DashboardTab } from "@/components/dashboard/Sidebar";

interface MobileBottomNavProps {
  role: string;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
}

export default function MobileBottomNav({
  role,
  activeTab,
  onSelectTab,
}: MobileBottomNavProps) {
  const queueLabel =
    role === "STAFF" ? "Queue" : role === "ADMIN" ? "Dispatch" : "Tickets";
  const QueueIcon = role === "STAFF" ? ListChecks : Ticket;

  const isQueueActive =
    activeTab === "tickets" ||
    (role === "ADMIN" && (activeTab === "volunteers" || activeTab === "users"));

  return (
    <nav
      aria-label="Mobile dashboard navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-10px_30px_rgba(30,58,138,0.08)]"
    >
      <div className="grid grid-cols-5 items-end px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {/* Home / Overview */}
        <button
          type="button"
          onClick={() => onSelectTab("overview")}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === "overview"
              ? "text-[#1E3A8A]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full transition-colors ${
              activeTab === "overview" ? "bg-[#EFF6FF]" : "bg-transparent"
            }`}
          >
            <Home size={18} strokeWidth={1.75} />
          </span>
          <span className="text-[10px] font-bold leading-none">Home</span>
        </button>

        {/* Tickets / Queue / Dispatch */}
        <button
          type="button"
          onClick={() => onSelectTab("tickets")}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
            isQueueActive
              ? "text-[#1E3A8A]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full transition-colors ${
              isQueueActive ? "bg-[#EFF6FF]" : "bg-transparent"
            }`}
          >
            <QueueIcon size={18} strokeWidth={1.75} />
          </span>
          <span className="text-[10px] font-bold leading-none">{queueLabel}</span>
        </button>

        {/* Center Raised Sapphire AI Report Action */}
        <button
          type="button"
          onClick={openCampusFixAiWidget}
          aria-label="Open AI Report Assistant"
          className="flex flex-col items-center justify-end -mt-5 pb-1 cursor-pointer group focus:outline-none"
        >
          <span className="relative inline-flex group-active:scale-95 transition-transform">
            <span className="w-12 h-12 rounded-2xl btn-primary text-white flex items-center justify-center ring-4 ring-white border border-[#D4AF37]/45">
              <Bot size={21} strokeWidth={1.75} />
            </span>
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </span>
          <span className="text-[10px] font-extrabold text-[#1E3A8A] mt-1 leading-none">
            AI Report
          </span>
        </button>

        {/* Live Chat */}
        <button
          type="button"
          onClick={() => onSelectTab("chat")}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === "chat"
              ? "text-[#1E3A8A]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full transition-colors ${
              activeTab === "chat" ? "bg-[#EFF6FF]" : "bg-transparent"
            }`}
          >
            <MessageSquare size={18} strokeWidth={1.75} />
          </span>
          <span className="text-[10px] font-bold leading-none">Chat</span>
        </button>

        {/* Profile */}
        <button
          type="button"
          onClick={() => onSelectTab("profile")}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === "profile"
              ? "text-[#1E3A8A]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full transition-colors ${
              activeTab === "profile" ? "bg-[#EFF6FF]" : "bg-transparent"
            }`}
          >
            <User size={18} strokeWidth={1.75} />
          </span>
          <span className="text-[10px] font-bold leading-none">Profile</span>
        </button>
      </div>
    </nav>
  );
}
