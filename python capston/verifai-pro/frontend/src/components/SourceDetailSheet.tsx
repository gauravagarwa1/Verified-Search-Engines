import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ExternalLink,
  Bookmark,
  Globe2,
  Building2,
  ShieldCheck,
  ArrowRight,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import { fetchSourceDetail } from "@/lib/api";
import type { SourceDetailResponse } from "@/types";
import { TrustScoreRing } from "./TrustScoreRing";
import { TrustBreakdownPanel } from "./TrustBreakdownPanel";

interface SourceDetailSheetProps {
  sourceId: string | null;
  savedIds: Set<string>;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onSelectSource: (id: string) => void;
  onRunSearch: (query: string, category?: string, country?: string) => void;
}

export const SourceDetailSheet: React.FC<SourceDetailSheetProps> = ({
  sourceId,
  savedIds,
  onClose,
  onToggleSave,
  onSelectSource,
  onRunSearch,
}) => {
  const [detail, setDetail] = useState<SourceDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCite, setCopiedCite] = useState(false);

  useEffect(() => {
    if (!sourceId) {
      setDetail(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    fetchSourceDetail(sourceId)
      .then((data) => {
        if (active) setDetail(data);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sourceId]);

  useEffect(() => {
    if (!sourceId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sourceId, onClose]);

  const handleCopyCitation = () => {
    if (!detail) return;
    const s = detail.source;
    const citation = `${s.publisher}. "${s.title}." ${s.url} (VerifAI Trust Score: ${s.trust_score}/100)`;
    navigator.clipboard?.writeText(citation).then(() => {
      setCopiedCite(true);
      window.setTimeout(() => setCopiedCite(false), 1800);
    });
  };

  return (
    <AnimatePresence>
      {sourceId && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Source provenance details">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-2xl h-full bg-surface-1 border-l border-hairline overflow-y-auto p-6 sm:p-8 flex flex-col gap-6"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-secondary">
                <ShieldCheck className="w-4 h-4 text-accent" />
                <span>Source Details & Provenance</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close source details"
                className="w-9 h-9 rounded-lg bg-surface-2 border border-hairline flex items-center justify-center text-ink-secondary hover:text-ink-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-20 gap-2.5 text-sm text-ink-secondary">
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
                <span>Loading source details…</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 text-sm text-amber-300">
                {error}
              </div>
            )}

            {!loading && detail && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-accent">{detail.source.domain}</span>
                    <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-ink-primary mt-1 leading-snug">
                      {detail.source.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed mt-2.5">
                      {detail.source.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <TrustScoreRing
                      score={detail.source.trust_score}
                      tierCode={detail.source.tier_code}
                      size="lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-surface-2 border border-hairline p-3.5">
                    <div className="text-xs font-medium text-ink-muted">
                      Jurisdiction
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                      <Globe2 className="w-4 h-4 text-sky-400" />
                      <span>{detail.source.country}</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface-2 border border-hairline p-3.5">
                    <div className="text-xs font-medium text-ink-muted">
                      Institution Type
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-primary">
                      <Building2 className="w-4 h-4 text-accent" />
                      <span>{detail.source.type}</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface-2 border border-hairline p-3.5">
                    <div className="text-xs font-medium text-ink-muted">
                      Verification Status
                    </div>
                    <div className="mt-1 text-sm font-semibold text-emerald-400">
                      {detail.source.verification_tier}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-surface-2/50 border border-hairline p-4 space-y-3">
                  <div>
                    <div className="text-xs font-medium text-ink-muted">Official Publisher</div>
                    <p className="text-sm font-medium text-ink-primary mt-0.5">{detail.source.publisher}</p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={detail.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
                    >
                      <span>Open Official Website</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onToggleSave(detail.source.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
                        savedIds.has(detail.source.id)
                          ? "bg-accent-soft border-accent/40 text-accent"
                          : "bg-surface-1 border-hairline text-ink-secondary hover:text-ink-primary"
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          savedIds.has(detail.source.id) ? "fill-current" : ""
                        }`}
                      />
                      <span>{savedIds.has(detail.source.id) ? "Saved" : "Save Source"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCitation}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-1 border border-hairline text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
                    >
                      {copiedCite ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedCite ? "Citation copied" : "Copy citation"}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-ink-primary">
                    Trust Score Breakdown ({detail.source.trust_score}/100)
                  </h3>
                  <TrustBreakdownPanel
                    profile={detail.source.trust_profile}
                    onSelectSource={onSelectSource}
                  />
                </div>

                {detail.related.length > 0 && (
                  <div>
                    <h3 className="font-display text-base font-bold text-ink-primary mb-3">
                      Related Verified Portals
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {detail.related.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectSource(rel.id)}
                          className="text-left rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-hairline hover:border-strong p-3.5 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink-primary truncate">
                              {rel.title}
                            </span>
                            <span className="font-mono text-xs font-semibold text-emerald-400">
                              {rel.trust_score}
                            </span>
                          </div>
                          <div className="text-xs text-ink-muted mt-1 truncate">
                            {rel.domain} · {rel.country}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-hairline space-y-2">
                  <div className="text-xs font-semibold text-ink-muted">
                    Explore further
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onRunSearch("", detail.source.category, "All");
                        onClose();
                      }}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-hairline text-sm text-ink-secondary hover:text-ink-primary transition-colors"
                    >
                      <span>Browse all portals in {detail.source.category}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRunSearch("", "All", detail.source.country);
                        onClose();
                      }}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-hairline text-sm text-ink-secondary hover:text-ink-primary transition-colors"
                    >
                      <span>Browse all portals in {detail.source.country}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
