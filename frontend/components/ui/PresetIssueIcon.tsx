"use client";

import { Droplets, MonitorPlay, Wifi, Zap } from "lucide-react";
import { PresetIconKey } from "@/lib/constants/issue-presets";

interface PresetIssueIconProps {
  iconKey: PresetIconKey;
  size?: number;
  className?: string;
}

export default function PresetIssueIcon({
  iconKey,
  size = 13,
  className = "",
}: PresetIssueIconProps) {
  switch (iconKey) {
    case "electrical":
      return <Zap size={size} strokeWidth={1.75} className={className} />;
    case "multimedia":
      return <MonitorPlay size={size} strokeWidth={1.75} className={className} />;
    case "wifi":
      return <Wifi size={size} strokeWidth={1.75} className={className} />;
    case "plumbing":
      return <Droplets size={size} strokeWidth={1.75} className={className} />;
  }
}
