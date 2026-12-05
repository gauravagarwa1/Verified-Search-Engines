import React from "react";
import { motion } from "motion/react";

interface TrustScoreRingProps {
  score: number;
  tierCode: "verified" | "institutional" | "partial";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export const TrustScoreRing: React.FC<TrustScoreRingProps> = ({
  score,
  tierCode,
  size = "md",
  showLabel = false,
}) => {
  const dims =
    size === "sm"
      ? { box: 42, r: 16, stroke: 3, text: "text-[11px]" }
      : size === "lg"
      ? { box: 84, r: 34, stroke: 5, text: "text-xl" }
      : { box: 54, r: 21, stroke: 3.5, text: "text-sm" };

  const circumference = 2 * Math.PI * dims.r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const palette =
    tierCode === "verified"
      ? { stroke: "#10B981", text: "text-emerald-400", bg: "rgba(16, 185, 129, 0.12)" }
      : tierCode === "institutional"
      ? { stroke: "#38BDF8", text: "text-sky-400", bg: "rgba(56, 189, 248, 0.12)" }
      : { stroke: "#F59E0B", text: "text-amber-400", bg: "rgba(245, 158, 11, 0.12)" };

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: dims.box, height: dims.box }}
        title={`Trust Layer Index: ${clamped}/100`}
      >
        <svg
          width={dims.box}
          height={dims.box}
          viewBox={`0 0 ${dims.box} ${dims.box}`}
          className="-rotate-90"
        >
          <circle
            cx={dims.box / 2}
            cy={dims.box / 2}
            r={dims.r}
            fill={palette.bg}
            stroke="var(--border-hairline)"
            strokeWidth={dims.stroke}
          />
          <motion.circle
            cx={dims.box / 2}
            cy={dims.box / 2}
            r={dims.r}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={dims.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <span
          className={`absolute font-mono font-semibold tabular-nums tracking-tight ${dims.text} text-ink-primary`}
        >
          {clamped}
        </span>
      </div>
      {showLabel && (
        <div className="flex flex-col">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
            Trust Index
          </span>
          <span className={`text-xs font-medium ${palette.text}`}>
            {clamped}/100
          </span>
        </div>
      )}
    </div>
  );
};
