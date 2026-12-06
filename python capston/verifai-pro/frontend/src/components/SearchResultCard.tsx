import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bookmark,
  ChevronDown,
  ExternalLink,
  Globe2,
  ShieldCheck,
  ShieldAlert,
  FileSearch,
  Copy,
  Check,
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
  const [copied, setCopied] = useState(false);

  const tierBadge =
    doc.tier_code === "verified"
      ? {
          icon: <ShieldCheck className="w-3.5 h-3.5" />,
          classes: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
        }
      : doc.tier_code === "institutional"
      ? {
          icon: <ShieldCheck className="w-3.5 h-3.5" />,
          classes: "text-sky-400 bg-sky-500/10 border-sky-500/25",
        }
      : {
          icon: <ShieldAlert className="w-3.5 h-3.5" />,
          classes: "text-amber-400 bg-amber-500/10 border-amber-500/25",
        };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(doc.url).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index * 0.025, 0.16) }}
      className="group rounded-2xl bg-surface-1 border border-hairline hover:border-strong transition-colors p-5 sm:p-6"
    >
      <div className="flex items-start gap-4 sm:gap-5">
        <div className="hidden sm:flex pt-0.5">
          <TrustScoreRing score={doc.trust_score} tierCode={doc.tier_code} size="md" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {citationIndex !== undefined && (
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-accent-soft text-accent border border-accent/25">
                    [{citationIndex}]
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${tierBadge.classes}`}
                >
                  {tierBadge.icon}
                  <span>{doc.verification_tier}</span>
                </span>
                <span className="font-mono text-xs text-ink-muted truncate">
                  {doc.domain}
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-[19px] font-bold tracking-tight text-ink-primary leading-snug">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors inline-flex items-center gap-1.5"
                >
                  <span>{doc.title}</span>
                  <ExternalLink className="w-4 h-4 opacity-45 group-hover:opacity-100 shrink-0" />
                </a>
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="sm:hidden">
                <TrustScoreRing score={doc.trust_score} tierCode={doc.tier_code} size="sm" />
              </div>
              <button
                type="button"
                onClick={handleCopyUrl}
                title="Copy official link"
                aria-label={`Copy URL for ${doc.title}`}
                className="h-9 w-9 rounded-lg border bg-surface-2 border-hairline text-ink-muted hover:text-ink-primary hover:border-strong flex items-center justify-center transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(doc.id)}
                aria-label={isSaved ? `Remove ${doc.title} from saved` : `Save ${doc.title}`}
                title={isSaved ? "Saved to library" : "Save source"}
                className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-colors ${
                  isSaved
                    ? "bg-accent-soft border-accent/40 text-accent"
                    : "bg-surface-2 border-hairline text-ink-muted hover:text-ink-primary hover:border-strong"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          <p className="mt-2.5 text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
            {doc.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-hairline">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-2 border border-hairline text-ink-secondary font-medium">
                <Globe2 className="w-3.5 h-3.5 text-ink-muted" />
                {doc.country}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-surface-2 border border-hairline text-ink-secondary font-medium">
                {doc.category}
              </span>
              <span className="hidden lg:inline text-ink-muted truncate max-w-[280px]">
                · {doc.publisher}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-ink-secondary hover:text-ink-primary bg-surface-2 hover:bg-surface-3 border border-hairline transition-colors"
              >
                <span>Trust Breakdown</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => onInspectSource(doc.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium text-ink-secondary hover:text-ink-primary bg-surface-2 hover:bg-surface-3 border border-hairline transition-colors"
              >
                <FileSearch className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold bg-accent text-white hover:bg-accent-hover transition-colors"
              >
                <span>Visit site</span>
                <ExternalLink className="w-3.5 h-3.5" />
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
