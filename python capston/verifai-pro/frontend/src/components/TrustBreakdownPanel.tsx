import React from "react";
import { ShieldCheck, Database, GitCompare, UserCheck, ArrowUpRight, Info } from "lucide-react";
import type { TrustProfile } from "@/types";

interface TrustBreakdownPanelProps {
  profile: TrustProfile;
  onSelectSource?: (sourceId: string) => void;
}

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  reputation: <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />,
  provenance: <Database className="w-4 h-4 text-sky-400 shrink-0" />,
  cross_reference: <GitCompare className="w-4 h-4 text-accent shrink-0" />,
  curation: <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />,
};

export const TrustBreakdownPanel: React.FC<TrustBreakdownPanelProps> = ({
  profile,
  onSelectSource,
}) => {
  return (
    <div className="mt-4 pt-4 border-t border-hairline space-y-3.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {profile.pillars.map((pillar) => {
          const pct = Math.round((pillar.score / pillar.max) * 100);
          return (
            <div
              key={pillar.key}
              className="rounded-xl bg-surface-2/80 border border-hairline p-3.5"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                  {PILLAR_ICONS[pillar.key]}
                  <span>{pillar.label}</span>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-ink-secondary">
                  {pillar.score}/{pillar.max}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-3 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          );
        })}
      </div>

      {profile.corroborating_sources.length > 0 && (
        <div className="rounded-xl bg-surface-2/50 border border-hairline p-3.5">
          <div className="text-xs font-medium text-ink-muted mb-2.5">
            Peer institutional portals in this category ({profile.cross_ref_count})
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.corroborating_sources.map((peer) => (
              <button
                key={peer.id}
                type="button"
                onClick={() => onSelectSource?.(peer.id)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs bg-surface-1 border border-hairline text-ink-secondary hover:text-ink-primary hover:border-strong transition-colors"
              >
                <span className="font-medium truncate max-w-[180px]">{peer.title}</span>
                <span className="font-mono text-ink-muted">{peer.domain}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-accent shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 text-[13px] text-ink-secondary leading-relaxed bg-surface-2/40 rounded-xl px-3.5 py-3 border border-hairline">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <span>{profile.explanation}</span>
      </div>
    </div>
  );
};
