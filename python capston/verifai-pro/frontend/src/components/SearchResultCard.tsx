import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bookmark,
  ChevronDown,
  ExternalLink,
  Globe2,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  FileSearch,
} from "lucide-react";
import type { SourceDocument } from "@/types";
import { TrustScoreRing } from "./TrustScoreRing";
import { TrustBreakdownPanel } from "./TrustBreakdownPanel";

interface SearchResultCardProps {
  doc: SourceDocument;
  index: number;
  citationIndex?: number;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onInspectSource: (id: string) => void;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({
  doc,
  index,
  citationIndex,
  isSaved,
  onToggleSave,
  onInspectSource,
}) => {
  const [expanded, setExpanded] = useState(false);

  const tierBadge =
    doc.tier_code === "verified"
      ? {
          icon: <ShieldCheck className="w-3 h-3" />,
          classes: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
        }
      : doc.tier_code === "institutional"
      ? {
          icon: <ShieldCheck className="w-3 h-3" />,
          classes: "text-sky-400 bg-sky-500/10 border-sky-500/25",
        }
      : {
          icon: <ShieldAlert className="w-3 h-3" />,
          classes: "text-amber-400 bg-amber-500/10 border-amber-500/25",
        };

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.2) }}
      className="group rounded-xl bg-surface-1 border border-hairline hover:border-strong transition-colors p-4 sm:p-5"
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        <div className="hidden sm:flex pt-0.5">
          <TrustScoreRing score={doc.trust_score} tierCode={doc.tier_code} size="md" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                {citationIndex !== undefined && (
                  <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-accent-soft text-accent border border-accent/25">
                    [{citationIndex}]
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${tierBadge.classes}`}
                >
                  {tierBadge.icon}
                  <span>{doc.verification_tier}</span>
                </span>
                {doc.match_type === "semantic_concept" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent-soft text-accent border border-accent/25">
                    <Sparkles className="w-2.5 h-2.5" />
                    Topic-aligned
                  </span>
                )}
                <span className="font-mono text-[11px] text-ink-muted truncate">
                  {doc.domain}
                </span>
              </div>

              <h3 className="font-display text-[15px] sm:text-base font-bold tracking-tight text-ink-primary leading-snug">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors inline-flex items-center gap-1.5"
                >
                  <span>{doc.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 shrink-0" />
                </a>
              </h3>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="sm:hidden">
                <TrustScoreRing score={doc.trust_score} tierCode={doc.tier_code} size="sm" />
              </div>
              <button
                type="button"
                onClick={() => onToggleSave(doc.id)}
                aria-label={isSaved ? `Remove ${doc.title} from saved` : `Save ${doc.title}`}
                title={isSaved ? "Saved to workspace" : "Save source"}
                className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors ${
                  isSaved
                    ? "bg-accent-soft border-accent/40 text-accent"
                    : "bg-surface-2 border-hairline text-ink-muted hover:text-ink-primary hover:border-strong"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs sm:text-[13px] text-ink-secondary leading-relaxed">
            {doc.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-hairline">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-2 border border-hairline text-ink-secondary">
                <Globe2 className="w-3 h-3 text-ink-muted" />
                {doc.country}
              </span>
              <span className="px-2 py-0.5 rounded bg-surface-2 border border-hairline text-ink-secondary">
                {doc.category}
              </span>
              <span className="hidden md:inline text-ink-muted truncate max-w-[260px]">
                · {doc.publisher}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink-primary bg-surface-2 hover:bg-surface-3 border border-hairline transition-colors"
              >
                <span>Trust Breakdown</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => onInspectSource(doc.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink-primary bg-surface-2 hover:bg-surface-3 border border-hairline transition-colors"
              >
                <FileSearch className="w-3 h-3" />
                <span>Inspect</span>
              </button>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-accent text-white hover:bg-accent-hover transition-colors"
              >
                <span>Visit</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <TrustBreakdownPanel
                  profile={doc.trust_profile}
                  onSelectSource={onInspectSource}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};
