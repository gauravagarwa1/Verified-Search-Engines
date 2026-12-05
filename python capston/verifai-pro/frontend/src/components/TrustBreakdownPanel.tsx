import React from "react";
import { ShieldCheck, Database, GitCompare, UserCheck, ArrowUpRight, Info } from "lucide-react";
import type { TrustProfile } from "@/types";

interface TrustBreakdownPanelProps {
  profile: TrustProfile;
  onSelectSource?: (sourceId: string) => void;
}

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  reputation: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
  provenance: <Database className="w-3.5 h-3.5 text-sky-400" />,
  cross_reference: <GitCompare className="w-3.5 h-3.5 text-accent" />,
  curation: <UserCheck className="w-3.5 h-3.5 text-amber-400" />,
};

export const TrustBreakdownPanel: React.FC<TrustBreakdownPanelProps> = ({
  profile,
  onSelectSource,
}) => {
  return (
    <div className="mt-3 pt-3 border-t border-hairline space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {profile.pillars.map((pillar) => {
          const pct = Math.round((pillar.score / pillar.max) * 100);
          return (
            <div
              key={pillar.key}
              className="rounded-lg bg-surface-2/80 border border-hairline p-2.5"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-ink-primary">
                  {PILLAR_ICONS[pillar.key]}
                  <span>{pillar.label}</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-ink-secondary">
                  {pillar.score}/{pillar.max}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-ink-muted leading-snug">
                {pillar.detail}
              </p>
            </div>
          );
        })}
      </div>

      {profile.corroborating_sources.length > 0 && (
        <div className="rounded-lg bg-surface-2/50 border border-hairline p-2.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-2">
            Cross-Referenced Peer Sources ({profile.cross_ref_count} in directory)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {profile.corroborating_sources.map((peer) => (
              <button
                key={peer.id}
                type="button"
                onClick={() => onSelectSource?.(peer.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] bg-surface-1 border border-hairline text-ink-secondary hover:text-ink-primary hover:border-strong transition-colors"
              >
                <span className="font-medium truncate max-w-[160px]">{peer.title}</span>
                <span className="font-mono text-[10px] text-ink-muted">{peer.domain}</span>
                <ArrowUpRight className="w-3 h-3 text-accent shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 text-[11px] text-ink-muted leading-relaxed bg-surface-2/40 rounded-lg px-3 py-2 border border-hairline">
        <Info className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
        <span>{profile.explanation}</span>
      </div>
    </div>
  );
};
