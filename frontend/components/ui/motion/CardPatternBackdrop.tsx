"use client";

export type PatternVariant =
  | "spirograph"
  | "contours"
  | "ribbons"
  | "rosette"
  | "prism"
  | "orbits";

interface CardPatternBackdropProps {
  variant: PatternVariant;
  strokeColor: string;
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

function renderSpirograph(strokeColor: string) {
  const cx = 302;
  const cy = 80;
  return Array.from({ length: 28 }, (_, i) => {
    const angle = r2((i * 180) / 28);
    return (
      <ellipse
        key={i}
        cx={cx}
        cy={cy}
        rx={68}
        ry={22}
        transform={`rotate(${angle} ${cx} ${cy})`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={0.7}
        vectorEffect="non-scaling-stroke"
      />
    );
  });
}

function renderContours(strokeColor: string) {
  return Array.from({ length: 18 }, (_, i) => {
    const spread = i * 7.8;
    const startX = r2(190 + spread * 0.52);
    const cp1x = r2(220 + spread * 0.38);
    const cp1y = r2(18 + i * 2.1);
    const cp2x = r2(280 - i * 1.4);
    const cp2y = r2(142 - i * 1.9);
    const endX = r2(368);
    const endY = r2(10 + i * 6.5);
    const d = `M ${startX} -8 C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
    return (
      <path
        key={i}
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={0.7}
        vectorEffect="non-scaling-stroke"
      />
    );
  });
}

function renderRibbons(strokeColor: string) {
  return Array.from({ length: 16 }, (_, i) => {
    const offset = (i - 7.5) * 6.2;
    const x0 = r2(128 + offset * 0.85);
    const y0 = 172;
    const cp1x = r2(196 + offset * 0.55);
    const cp1y = r2(96 - Math.sin(i * 0.45) * 26);
    const cp2x = r2(278 + offset * 0.45);
    const cp2y = r2(66 + Math.cos(i * 0.45) * 26);
    const x1 = r2(372);
    const y1 = r2(-12 + offset * 0.9);
    return (
      <path
        key={i}
        d={`M ${x0} ${y0} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={0.7}
        vectorEffect="non-scaling-stroke"
      />
    );
  });
}

function renderRosette(strokeColor: string) {
  const cx = 302;
  const cy = 80;
  return (
    <>
      {Array.from({ length: 18 }, (_, i) => {
        const angle = i * 20;
        const d = `M ${cx} ${cy} C ${cx + 22} ${cy - 36}, ${cx + 58} ${cy - 22}, ${cx + 68} ${cy} C ${cx + 58} ${cy + 22}, ${cx + 22} ${cy + 36}, ${cx} ${cy} Z`;
        return (
          <path
            key={i}
            d={d}
            transform={`rotate(${angle} ${cx} ${cy})`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={0.7}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r={24}
        fill="none"
        stroke={strokeColor}
        strokeWidth={0.7}
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}

function renderPrism(strokeColor: string) {
  const cx = 302;
  const cy = 80;
  return Array.from({ length: 14 }, (_, i) => {
    const radius = 18 + i * 5.2;
    const rot = r2(i * 7.5);
    const pts = Array.from({ length: 6 }, (__, s) => {
      const theta = ((s * 60 + rot) * Math.PI) / 180;
      return `${r2(cx + radius * Math.cos(theta))},${r2(cy + radius * Math.sin(theta))}`;
    }).join(" ");
    return (
      <polygon
        key={i}
        points={pts}
        fill="none"
        stroke={strokeColor}
        strokeWidth={0.7}
        vectorEffect="non-scaling-stroke"
      />
    );
  });
}

function renderOrbits(strokeColor: string) {
  const cx = 298;
  const cy = 80;
  const dots = [
    { idx: 3, deg: 22 },
    { idx: 5, deg: 158 },
    { idx: 7, deg: -34 },
    { idx: 9, deg: 205 },
    { idx: 11, deg: 42 },
  ];

  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const rx = r2(26 + i * 6.4);
        const ry = r2(13 + i * 3.1);
        const tilt = r2(-28 + i * 5.4);
        const dotMatch = dots.find((d) => d.idx === i);
        let dotX = cx;
        let dotY = cy;
        if (dotMatch) {
          const rad = (dotMatch.deg * Math.PI) / 180;
          const tiltRad = (tilt * Math.PI) / 180;
          const lx = rx * Math.cos(rad);
          const ly = ry * Math.sin(rad);
          dotX = r2(cx + lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad));
          dotY = r2(cy + lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad));
        }
        return (
          <g key={i}>
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              transform={`rotate(${tilt} ${cx} ${cy})`}
              fill="none"
              stroke={strokeColor}
              strokeWidth={0.7}
              vectorEffect="non-scaling-stroke"
            />
            {dotMatch && (
              <circle
                cx={dotX}
                cy={dotY}
                r={2}
                fill={strokeColor}
                stroke={strokeColor}
                strokeWidth={0.7}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
        );
      })}
    </>
  );
}

export default function CardPatternBackdrop({
  variant,
  strokeColor,
}: CardPatternBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(circle_at_84%_50%,black_32%,transparent_80%)] opacity-[0.22] group-hover:opacity-[0.34] transition-opacity duration-700 ease-out"
    >
      <svg
        viewBox="0 0 360 160"
        preserveAspectRatio="xMaxYMid slice"
        className="w-full h-full origin-[84%_50%] transition-transform duration-700 ease-out group-hover:scale-[1.04] group-hover:rotate-[2deg] group-hover:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
      >
        {variant === "spirograph" && renderSpirograph(strokeColor)}
        {variant === "contours" && renderContours(strokeColor)}
        {variant === "ribbons" && renderRibbons(strokeColor)}
        {variant === "rosette" && renderRosette(strokeColor)}
        {variant === "prism" && renderPrism(strokeColor)}
        {variant === "orbits" && renderOrbits(strokeColor)}
      </svg>
    </div>
  );
}
