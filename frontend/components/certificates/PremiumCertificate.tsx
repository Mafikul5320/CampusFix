"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { CertificateTier, ICertificate } from "@/types/certificate";

interface PremiumCertificateProps {
  certificate: ICertificate;
  certificateRef?: React.RefObject<HTMLDivElement | null>;
}

const CERT_WIDTH = 1120;
const CERT_HEIGHT = 792;

const DISTINCTION_BADGE: Record<CertificateTier, string> = {
  BRONZE: "DISTINCTION TIER · BRONZE CONTRIBUTOR (10+ Accredited Hours)",
  SILVER: "DISTINCTION TIER · SILVER CONTRIBUTOR (25+ Accredited Hours)",
  GOLD: "DISTINCTION TIER · GOLD CAMPUS LEADER (50+ Accredited Hours)",
};

const emptySubscribe = () => () => {};

function useClientOrigin(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );
}

function formatIssuedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Generates ~28 delicate sweeping silver guilloche lines matching the
 * flowing right-center silk curve behind the certificate seal.
 */
function buildGuillochePaths(): string[] {
  return Array.from({ length: 28 }, (_, i) => {
    const xTop = 382 + i * 5.2;
    const c1x = 465 + i * 6.4;
    const c1y = 185 - i * 1.5;
    const c2x = 885 - i * 4.4;
    const c2y = 265 + i * 3.8;
    const midX = 852 + i * 3.5;
    const midY = 480 + i * 1.2;
    const c3x = 815 + i * 3.1;
    const c3y = 625 + i * 1.4;
    const c4x = 585 + i * 5.5;
    const c4y = 695 + i * 0.8;
    const endX = 625 + i * 4.4;
    return `M ${xTop.toFixed(1)} 26 C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)} C ${c3x.toFixed(1)} ${c3y.toFixed(1)}, ${c4x.toFixed(1)} ${c4y.toFixed(1)}, ${endX.toFixed(1)} 766`;
  });
}

/**
 * Generates a symmetric 20-point scalloped rosette SVG path centered at (cx, cy).
 */
function buildScallopedRosettePath(
  cx: number,
  cy: number,
  points = 20,
  outerRadius = 82,
  valleyRadius = 70
): string {
  const step = (Math.PI * 2) / points;
  const commands: string[] = [];

  for (let i = 0; i < points; i++) {
    const aStart = i * step - Math.PI / 2;
    const aMid = aStart + step * 0.5;
    const aEnd = aStart + step;

    const x1 = cx + valleyRadius * Math.cos(aStart);
    const y1 = cy + valleyRadius * Math.sin(aStart);
    const xCtrl = cx + (outerRadius + 6) * Math.cos(aMid);
    const yCtrl = cy + (outerRadius + 6) * Math.sin(aMid);
    const x2 = cx + valleyRadius * Math.cos(aEnd);
    const y2 = cy + valleyRadius * Math.sin(aEnd);

    if (i === 0) {
      commands.push(`M ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    }
    commands.push(
      `Q ${xCtrl.toFixed(2)} ${yCtrl.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`
    );
  }
  commands.push("Z");
  return commands.join(" ");
}

function tinyStarPath(cx: number, cy: number, r = 4.6): string {
  const inner = r * 0.44;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    pts.push(
      `${(cx + radius * Math.cos(angle)).toFixed(2)},${(
        cy +
        radius * Math.sin(angle)
      ).toFixed(2)}`
    );
  }
  return `M ${pts.join(" L ")} Z`;
}

const GUILLOCHE_PATHS = buildGuillochePaths();
const ROSETTE_PATH = buildScallopedRosettePath(105, 105, 20, 82, 70);

export default function PremiumCertificate({
  certificate,
  certificateRef,
}: PremiumCertificateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const origin = useClientOrigin();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) {
        setScale(Math.min(1, nextWidth / CERT_WIDTH));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const holderName = certificate.user?.name || "Campus Volunteer";
  const department = certificate.user?.department?.trim() || "";
  const universityId = certificate.user?.universityId?.trim() || "";
  const qualificationLine = [
    department || null,
    universityId ? `Student ID: ${universityId}` : null,
  ]
    .filter(Boolean)
    .join("  •  ");

  const distinctionLabel =
    DISTINCTION_BADGE[certificate.tier] ?? DISTINCTION_BADGE.BRONZE;
  const issuedDate = formatIssuedDate(certificate.issuedAt);
  const tierWord = certificate.tier;

  const issueLabel = certificate.ticketsResolved === 1 ? "issue" : "issues";
  const hourLabel = certificate.totalHours === 1 ? "hour" : "hours";
  const ticketUnit = certificate.ticketsResolved === 1 ? "Ticket" : "Tickets";

  const verifyUrl = origin
    ? `${origin}/verify/${certificate.certificateCode}`
    : `https://campusfix-portal.vercel.app/verify/${certificate.certificateCode}`;

  return (
    <div ref={containerRef} className="w-full flex justify-center overflow-hidden">
      {/* Height-compensated responsive scaler */}
      <div
        style={{
          width: `${CERT_WIDTH * scale}px`,
          height: `${CERT_HEIGHT * scale}px`,
        }}
        className="relative shrink-0"
      >
        <div
          style={{
            width: `${CERT_WIDTH}px`,
            height: `${CERT_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          {/* Full-Resolution Certificate Canvas (1120 × 792) */}
          <div
            ref={certificateRef}
            style={{
              width: `${CERT_WIDTH}px`,
              height: `${CERT_HEIGHT}px`,
              backgroundColor: "#FFFFFF",
            }}
            className="relative overflow-hidden select-none shadow-[0_32px_90px_-24px_rgba(7,37,78,0.45)]"
          >
            {/* Visual Artwork SVG (Unchanged): Outer Frame, Silver Guilloche, Sweeping Navy & Gold Ribbons */}
            <svg
              viewBox="0 0 1120 792"
              className="absolute inset-0 w-full h-full pointer-events-none"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="cfNavyFrame" x1="0" y1="0" x2="1120" y2="792" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#07254E" />
                  <stop offset="50%" stopColor="#0B3670" />
                  <stop offset="100%" stopColor="#062045" />
                </linearGradient>

                <linearGradient id="cfNavyWave1" x1="560" y1="0" x2="1080" y2="792" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0A346B" />
                  <stop offset="55%" stopColor="#051E42" />
                  <stop offset="100%" stopColor="#0B3976" />
                </linearGradient>

                <linearGradient id="cfNavyWave2" x1="720" y1="0" x2="1120" y2="792" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#041936" />
                  <stop offset="50%" stopColor="#0D438A" />
                  <stop offset="100%" stopColor="#062248" />
                </linearGradient>

                <linearGradient id="cfNavyOuter" x1="900" y1="0" x2="1120" y2="792" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#082D5E" />
                  <stop offset="55%" stopColor="#12519C" />
                  <stop offset="100%" stopColor="#051B3A" />
                </linearGradient>

                <linearGradient id="cfGoldRibbon" x1="840" y1="0" x2="1040" y2="700" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0A8" />
                  <stop offset="24%" stopColor="#E6BE58" />
                  <stop offset="52%" stopColor="#9E6B12" />
                  <stop offset="78%" stopColor="#E8C25D" />
                  <stop offset="100%" stopColor="#B8801C" />
                </linearGradient>

                <linearGradient id="cfGoldCorner" x1="880" y1="792" x2="1120" y2="540" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF0A8" />
                  <stop offset="35%" stopColor="#E6BE58" />
                  <stop offset="75%" stopColor="#B8801C" />
                  <stop offset="100%" stopColor="#8F5E0D" />
                </linearGradient>

                <radialGradient id="cfPaperAura" cx="42%" cy="46%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="82%" stopColor="#FAFBFD" />
                  <stop offset="100%" stopColor="#F1F5F9" />
                </radialGradient>

                <filter id="cfWaveShadow" x="-10%" y="-10%" width="130%" height="130%">
                  <feDropShadow dx="-8" dy="4" stdDeviation="12" floodColor="#041A38" floodOpacity="0.28" />
                </filter>

                <filter id="cfRibbonShadow" x="-10%" y="-10%" width="130%" height="130%">
                  <feDropShadow dx="-5" dy="3" stdDeviation="8" floodColor="#031229" floodOpacity="0.35" />
                </filter>

                <clipPath id="cfInnerPaperClip">
                  <rect x="26" y="26" width="1068" height="740" />
                </clipPath>
              </defs>

              <rect x="0" y="0" width="1120" height="792" fill="url(#cfNavyFrame)" />
              <rect x="26" y="26" width="1068" height="740" fill="url(#cfPaperAura)" />

              <g clipPath="url(#cfInnerPaperClip)">
                {GUILLOCHE_PATHS.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    stroke={idx % 2 === 0 ? "#CBD5E1" : "#E2E8F0"}
                    strokeWidth="1.05"
                    strokeOpacity={0.55 - idx * 0.008}
                  />
                ))}
              </g>

              <g filter="url(#cfWaveShadow)">
                <path
                  d="M 485 0 C 665 75, 955 215, 982 435 C 1002 605, 855 730, 725 792 L 1120 792 L 1120 0 Z"
                  fill="url(#cfNavyWave1)"
                />
              </g>

              <path
                d="M 650 0 C 825 130, 995 295, 998 485 C 1000 635, 885 735, 765 792 L 1120 792 L 1120 0 Z"
                fill="url(#cfNavyWave2)"
                filter="url(#cfRibbonShadow)"
              />

              <path
                d="M 646 0 C 821 130, 991 295, 994 485 C 996 635, 881 735, 761 792"
                stroke="#E6BE58"
                strokeWidth="1.2"
                strokeOpacity="0.35"
              />

              <path
                d="M 852 0 C 932 145, 1008 285, 990 475 C 978 565, 948 618, 916 658 L 952 674 C 996 616, 1024 532, 1028 425 C 1034 245, 986 110, 932 0 Z"
                fill="url(#cfGoldRibbon)"
                filter="url(#cfRibbonShadow)"
              />

              <path
                d="M 962 0 C 1026 190, 1038 415, 1002 615 C 982 700, 905 755, 800 792 L 1120 792 L 1120 0 Z"
                fill="url(#cfNavyOuter)"
                filter="url(#cfRibbonShadow)"
              />

              <path
                d="M 885 792 C 982 728, 1068 638, 1120 538 L 1120 792 Z"
                fill="url(#cfGoldCorner)"
                filter="url(#cfRibbonShadow)"
              />
              <path
                d="M 946 792 C 1020 742, 1080 680, 1120 618 L 1120 792 Z"
                fill="#07254E"
                fillOpacity="0.16"
              />
            </svg>

            {/* Left-Aligned Qualification & Authority Column (68px..726px — Clear of Medal) */}
            <div
              style={{
                left: "68px",
                top: "52px",
                bottom: "52px",
                width: "658px",
              }}
              className="absolute z-10 flex flex-col justify-between"
            >
              {/* 1. Top Brand & Distinction Row (kept within 560px so clear of top navy curve) */}
              <div className="max-w-[565px] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 shrink-0">
                  <Image
                    src="/logo.png"
                    alt="CampusFix emblem"
                    width={30}
                    height={30}
                    unoptimized
                    className="w-[30px] h-[30px] object-contain shrink-0"
                  />
                  <div>
                    <p className="text-[15px] font-extrabold tracking-tight text-[#08254F] leading-none">
                      CampusFix
                    </p>
                    <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-slate-500 mt-1 leading-none">
                      Campus Operations &amp; Service
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-[#08254F]/[0.05] border border-[#D49F2A]/50 text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-[#08254F] whitespace-nowrap">
                  {distinctionLabel}
                </span>
              </div>

              {/* 2–5. Main Title, Recipient, Citation & Impact Metrics */}
              <div>
                {/* Main Title */}
                <h1 className="font-cert-serif text-[52px] font-bold tracking-[0.06em] text-[#08254F] leading-none uppercase">
                  Certificate
                </h1>

                {/* Gold Gradient Subtitle Bar */}
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #C89122 0%, #F3D272 52%, #D49F2A 100%)",
                  }}
                  className="inline-block px-4 py-1.5 mt-2 shadow-xs"
                >
                  <p className="font-cert-serif text-[16.5px] font-semibold tracking-[0.09em] text-[#0A192F] leading-tight uppercase">
                    Of Campus Service &amp; Operations
                  </p>
                </div>

                {/* Recipient Section */}
                <p className="mt-6 text-[11.5px] font-extrabold tracking-[0.2em] uppercase text-[#08254F]/75">
                  Proudly Presented To
                </p>

                <p className="font-cert-script text-[60px] leading-[1.12] text-[#08254F] mt-1 pr-3">
                  {holderName}
                </p>

                {/* Metallic Gold Underline */}
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #C89122 0%, #E8BF52 50%, #C89122 100%)",
                  }}
                  className="w-full max-w-[560px] h-[2.5px] mt-1"
                />

                {/* Recipient Qualification Metadata Line */}
                {qualificationLine && (
                  <p className="mt-2.5 text-[13px] font-bold text-[#0F172A]/85 tracking-wide">
                    {qualificationLine}
                  </p>
                )}

                {/* Official Recognition Statement */}
                <p className="mt-3.5 text-[13.5px] leading-[1.62] text-[#334155] font-medium max-w-[600px]">
                  In official recognition of dedicated volunteer leadership and
                  operational service as a Campus Support Volunteer, resolving{" "}
                  <span className="font-bold text-[#08254F]">
                    {certificate.ticketsResolved} verified campus {issueLabel}
                  </span>{" "}
                  and contributing{" "}
                  <span className="font-bold text-[#08254F]">
                    {certificate.totalHours} accredited service {hourLabel}
                  </span>{" "}
                  toward a cleaner, safer university environment.
                </p>

                {/* Compact 3-Column Verified Impact Metrics Strip */}
                <div className="mt-5 max-w-[560px] grid grid-cols-3 rounded-xl border border-[#D49F2A]/40 bg-[#FAFBFD] divide-x divide-[#D49F2A]/30">
                  <div className="px-4 py-2.5">
                    <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                      Verified Hours
                    </p>
                    <p className="text-[14px] font-extrabold text-[#08254F] mt-0.5 tabular-nums">
                      {certificate.totalHours} Hrs
                    </p>
                  </div>

                  <div className="px-4 py-2.5">
                    <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                      Issues Resolved
                    </p>
                    <p className="text-[14px] font-extrabold text-[#08254F] mt-0.5 tabular-nums">
                      {certificate.ticketsResolved} {ticketUnit}
                    </p>
                  </div>

                  <div className="px-4 py-2.5">
                    <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                      Date Issued
                    </p>
                    <p className="text-[13.5px] font-extrabold text-[#08254F] mt-0.5">
                      {issuedDate}
                    </p>
                  </div>
                </div>
              </div>

              {/* 6. Bottom Authority Signatures & Credential Verification Row */}
              <div className="max-w-[640px] grid grid-cols-[1fr_1fr_auto] items-end gap-6 pt-2">
                {/* Signature 1 */}
                <div>
                  <svg
                    viewBox="0 0 190 42"
                    fill="none"
                    className="w-36 h-9 mb-0.5 mx-auto"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 32C18 14 28 7 33 10C38 13 28 30 35 32C42 34 53 16 60 20C67 24 58 32 65 32C73 32 86 19 92 23C98 27 93 32 102 31C112 29 128 14 139 18C148 21 134 32 146 32C157 32 170 25 182 28"
                      stroke="#08254F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="h-[1.5px] bg-[#D49F2A]" />
                  <p className="text-[9.5px] font-extrabold tracking-[0.08em] text-[#08254F] uppercase mt-1.5 text-center leading-tight">
                    Director of Campus Operations
                  </p>
                </div>

                {/* Signature 2 */}
                <div>
                  <svg
                    viewBox="0 0 190 42"
                    fill="none"
                    className="w-36 h-9 mb-0.5 mx-auto"
                    aria-hidden="true"
                  >
                    <path
                      d="M14 30C26 17 37 11 42 15C47 19 36 31 45 31C54 31 65 18 73 21C81 24 72 32 83 30C94 28 107 12 117 16C125 19 113 31 125 31C137 31 151 20 176 25"
                      stroke="#08254F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="h-[1.5px] bg-[#D49F2A]" />
                  <p className="text-[9.5px] font-extrabold tracking-[0.08em] text-[#08254F] uppercase mt-1.5 text-center leading-tight">
                    CampusFix Verification Authority
                  </p>
                </div>

                {/* Verification QR & Credential ID */}
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 shadow-xs">
                  <QRCodeSVG
                    value={verifyUrl}
                    size={54}
                    level="M"
                    fgColor="#08254F"
                    bgColor="#FFFFFF"
                  />
                  <div className="pr-0.5">
                    <p className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400 leading-none">
                      Credential ID
                    </p>
                    <p className="font-mono text-[10.5px] font-extrabold text-[#08254F] mt-1 leading-none">
                      {certificate.certificateCode}
                    </p>
                    <p className="text-[8.5px] font-semibold text-slate-500 mt-1 leading-none">
                      Scan to verify authenticity
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 7. Right-Center Metallic Scalloped Gold Ribbon Seal Medal (Exact Visual Design Preserved) */}
            <div
              style={{ right: "148px", bottom: "118px" }}
              className="absolute z-20 pointer-events-none"
            >
              <svg
                viewBox="0 0 210 268"
                width="210"
                height="268"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cfMedalTailLeft" x1="50" y1="150" x2="90" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#A97414" />
                    <stop offset="45%" stopColor="#F0CB69" />
                    <stop offset="100%" stopColor="#CE9824" />
                  </linearGradient>

                  <linearGradient id="cfMedalTailRight" x1="120" y1="150" x2="165" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9A660F" />
                    <stop offset="50%" stopColor="#F5D77F" />
                    <stop offset="100%" stopColor="#C48D1D" />
                  </linearGradient>

                  <linearGradient id="cfRosetteGold" x1="25" y1="25" x2="185" y2="185" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFF1AC" />
                    <stop offset="28%" stopColor="#E9C056" />
                    <stop offset="55%" stopColor="#B8801C" />
                    <stop offset="82%" stopColor="#F4D374" />
                    <stop offset="100%" stopColor="#9E6B12" />
                  </linearGradient>

                  <linearGradient id="cfBevelGold" x1="45" y1="45" x2="165" y2="165" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9E6B12" />
                    <stop offset="50%" stopColor="#FFF0A8" />
                    <stop offset="100%" stopColor="#C89122" />
                  </linearGradient>

                  <filter id="cfMedalShadow" x="-15%" y="-15%" width="135%" height="135%">
                    <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#041A38" floodOpacity="0.32" />
                  </filter>
                </defs>

                {/* Two Notched Gold Ribbon Tails */}
                <g filter="url(#cfMedalShadow)">
                  <polygon
                    points="64,158 104,168 78,260 54,234 26,248"
                    fill="url(#cfMedalTailLeft)"
                  />
                  <polygon
                    points="106,168 146,158 184,248 156,234 132,260"
                    fill="url(#cfMedalTailRight)"
                  />
                </g>

                <ellipse cx="105" cy="176" rx="34" ry="8" fill="#041A38" fillOpacity="0.22" />

                <g filter="url(#cfMedalShadow)">
                  <path d={ROSETTE_PATH} fill="url(#cfRosetteGold)" />
                  <circle cx="105" cy="105" r="64" fill="url(#cfBevelGold)" />
                </g>

                {/* Deep Navy Center Disc */}
                <circle cx="105" cy="105" r="56" fill="#08254F" />

                {/* Dotted Gold Inner Ring */}
                <circle
                  cx="105"
                  cy="105"
                  r="48.5"
                  stroke="#EBC663"
                  strokeWidth="2.1"
                  strokeDasharray="1.8 4.4"
                  strokeLinecap="round"
                />

                {/* Top 3 Tiny Gold Stars */}
                <path d={tinyStarPath(89, 74, 4.2)} fill="#F3D272" />
                <path d={tinyStarPath(105, 69, 4.8)} fill="#F3D272" />
                <path d={tinyStarPath(121, 74, 4.2)} fill="#F3D272" />

                {/* Bold Centered Tier + VERIFIED + Small CAMPUSFIX */}
                <text
                  x="105"
                  y="97"
                  textAnchor="middle"
                  fill="#F4D374"
                  fontSize={tierWord === "BRONZE" ? "16.5" : "18.5"}
                  fontWeight="800"
                  letterSpacing="1.6"
                >
                  {tierWord}
                </text>
                <text
                  x="105"
                  y="114"
                  textAnchor="middle"
                  fill="#F4D374"
                  fontSize="12"
                  fontWeight="800"
                  letterSpacing="1.8"
                >
                  VERIFIED
                </text>
                <text
                  x="105"
                  y="128"
                  textAnchor="middle"
                  fill="#E6BE58"
                  fontSize="8"
                  fontWeight="700"
                  letterSpacing="1.8"
                >
                  CAMPUSFIX
                </text>

                {/* Bottom 3 Tiny Gold Stars */}
                <path d={tinyStarPath(89, 139, 4.2)} fill="#F3D272" />
                <path d={tinyStarPath(105, 144, 4.8)} fill="#F3D272" />
                <path d={tinyStarPath(121, 139, 4.2)} fill="#F3D272" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
