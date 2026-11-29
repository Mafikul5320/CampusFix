"use client";

import Image from "next/image";
import { Bell, Menu, Search } from "lucide-react";
import { toast } from "sonner";
import { IAuthUser } from "@/types/auth";

interface TopHeaderProps {
  user: IAuthUser;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenProfile?: () => void;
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

export default function TopHeader({
  user,
  searchQuery,
  onSearchChange,
  onOpenMobileSidebar,
  onOpenProfile,
}: TopHeaderProps) {
  const roleSubline = [
    user.designation || user.role,
    user.department,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="min-h-[5rem] py-3 bg-white/85 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-4 px-4 md:px-8 z-20 shrink-0">
      {/* Left: Mobile Menu + Search Input */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-lg">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 flex items-center justify-center shrink-0 transition"
        >
          <Menu size={18} />
        </button>

        <div className="relative w-full">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets (#NUB-1001), building, or room..."
            className="w-full bg-slate-100/90 border border-transparent focus:border-indigo-300 rounded-full py-2.5 pl-11 pr-4 text-xs md:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all outline-none"
          />
        </div>
      </div>

      {/* Right: Notification Bell & Active User Profile Pill */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() =>
            toast.info("All ticket updates and SLA alerts are live in your dashboard.")
          }
          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 transition-colors relative flex items-center justify-center cursor-pointer"
        >
          <Bell size={18} />
          <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          title="View and edit profile"
          className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full hover:bg-slate-100/80 border-l border-slate-200 transition text-left cursor-pointer"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name}
              width={36}
              height={36}
              unoptimized
              className="w-9 h-9 rounded-full object-cover shadow-sm border-2 border-white shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full btn-primary text-white text-xs font-extrabold flex items-center justify-center shadow-sm border-2 border-white shrink-0">
              {getInitials(user.name)}
            </div>
          )}
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-extrabold text-slate-900">{user.name}</p>
            <p className="text-[11px] font-semibold text-indigo-600">{roleSubline}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
