import React, { useEffect, useState } from "react";
import {
  MessageSquareText,
  ArrowRight,
  GitCompare,
  HelpCircle,
  Loader2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { fetchAssistantGuidance } from "@/lib/api";
import type { AssistantResponse } from "@/types";
import { TrustScoreRing } from "@/components/TrustScoreRing";

interface AssistantViewProps {
  initialQuery?: string;
  onRunSearch: (query: string, category?: string, country?: string) => void;
  onInspectSource: (id: string) => void;
}

const STARTER_TOPICS = ["Doctor", "Income tax", "Space science", "Scholarships", "Climate"];

export const AssistantView: React.FC<AssistantViewProps> = ({
  initialQuery = "",
  onRunSearch,
  onInspectSource,
}) => {
  const [promptInput, setPromptInput] = useState(initialQuery);
  const [data, setData] = useState<AssistantResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runAssist = async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAssistantGuidance({ query: q });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate guidance.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAssist(initialQuery);
  }, [initialQuery]);

  return (
    <div className="space-y-7 pb-14">
      <header className="pt-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-2">
          <MessageSquareText className="w-4 h-4" />
          <span>Research Assistant</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
          Query Refinement & Research Paths
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-2xl leading-relaxed">
          Turn broad topics into focused searches scoped to verified institutional categories, follow-up questions, and cross-country source comparisons.
        </p>
      </header>

      {/* Composer */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3.5 max-w-4xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAssist(promptInput);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Enter a broad topic or question (e.g. “Doctor”, “GST rules”, “Climate”)…"
            className="flex-1 rounded-xl bg-surface-2 border border-hairline focus:border-accent px-4 py-3 text-base text-ink-primary placeholder:text-ink-muted outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-60 text-white text-sm font-semibold transition-colors shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Build Research Plan</span>
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted mr-1">Examples:</span>
          {STARTER_TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setPromptInput(t);
                runAssist(t);
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 text-sm text-amber-300 max-w-4xl">
          {error}
        </div>
      )}

      {loading && !data && (
        <div className="flex items-center gap-2.5 py-12 text-sm text-ink-secondary">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          <span>Analyzing topic categories…</span>
        </div>
      )}

      {data && (
        <div className="space-y-7 max-w-5xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface-1 border border-hairline text-ink-secondary">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Grounded in VerifAI Directory Taxonomy</span>
          </div>

          <section className="space-y-3.5">
            <h2 className="font-display text-lg font-bold text-ink-primary">
              Focused Query Paths
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.refined_queries.map((rq) => (
                <button
                  key={rq.label}
                  type="button"
                  onClick={() => onRunSearch(rq.query, rq.category, rq.country)}
                  className="group text-left rounded-2xl bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-strong p-5 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-base font-bold text-ink-primary group-hover:text-accent transition-colors">
                      {rq.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0" />
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {rq.rationale}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs text-ink-muted">
                    <span className="px-2.5 py-1 rounded-md bg-surface-2 border border-hairline">
                      Category: {rq.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-surface-2 border border-hairline">
                      Region: {rq.country}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                <HelpCircle className="w-4 h-4 text-sky-400" />
                <span>Follow-up Research Questions</span>
              </div>
              <div className="space-y-2">
                {data.follow_up_questions.map((fq) => (
                  <button
                    key={fq}
                    type="button"
                    onClick={() => {
                      setPromptInput(fq);
                      runAssist(fq);
                    }}
                    className="w-full text-left flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-hairline text-sm text-ink-secondary hover:text-ink-primary transition-colors"
                  >
                    <span>{fq}</span>
                    <ArrowRight className="w-4 h-4 text-ink-muted shrink-0" />
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                <GitCompare className="w-4 h-4 text-emerald-400" />
                <span>Cross-Reference Source Pairs</span>
              </div>
              <div className="space-y-2">
                {data.cross_check_pairs.map((pair) => (
                  <button
                    key={pair.topic}
                    type="button"
                    onClick={() => onRunSearch(pair.query, pair.category, "All")}
                    className="w-full text-left rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-hairline p-3.5 transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-ink-primary">
                      <span>{pair.topic}</span>
                      <ArrowRight className="w-4 h-4 text-accent" />
                    </div>
                    <div className="mt-1 text-xs text-ink-muted">
                      {pair.sources.join("  ↔  ")}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {data.matching_preview.length > 0 && (
            <section className="space-y-3.5">
              <h2 className="font-display text-lg font-bold text-ink-primary">
                Matching Portals Ready to Inspect
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {data.matching_preview.map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => onInspectSource(src.id)}
                    className="text-left rounded-2xl bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-strong p-4 transition-colors space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted truncate">
                        {src.domain}
                      </span>
                      <TrustScoreRing
                        score={src.trust_score}
                        tierCode={src.tier_code}
                        size="sm"
                      />
                    </div>
                    <div className="font-display text-sm font-bold text-ink-primary line-clamp-2">
                      {src.title}
                    </div>
                    <div className="text-xs text-ink-muted">{src.country}</div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
