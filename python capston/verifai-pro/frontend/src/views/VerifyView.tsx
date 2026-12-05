import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ShieldCheck,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Search,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { fetchVerificationOverview } from "@/lib/api";
import type { VerificationOverviewResponse } from "@/types";
import { TrustScoreRing } from "@/components/TrustScoreRing";
import { TrustBreakdownPanel } from "@/components/TrustBreakdownPanel";

interface VerifyViewProps {
  onInspectSource: (id: string) => void;
}

export const VerifyView: React.FC<VerifyViewProps> = ({ onInspectSource }) => {
  const [data, setData] = useState<VerificationOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState(1);
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [filterText, setFilterText] = useState("");

  useEffect(() => {
    fetchVerificationOverview()
      .then((res) => {
        setData(res);
        if (res.sources.length > 0) {
          setSelectedSourceId(res.sources[0].id);
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-2 text-sm text-ink-secondary">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        <span>Loading Truth Verification Engine telemetry…</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-5 text-xs text-amber-300">
        {error || "Could not load verification engine."}
      </div>
    );
  }

  const currentStage =
    data.stages.find((s) => s.step === activeStage) || data.stages[0];
  const auditedSource =
    data.sources.find((s) => s.id === selectedSourceId) || data.sources[0];

  const filteredSources = data.sources.filter(
    (s) =>
      !filterText.trim() ||
      s.title.toLowerCase().includes(filterText.toLowerCase()) ||
      s.domain.toLowerCase().includes(filterText.toLowerCase()) ||
      s.country.toLowerCase().includes(filterText.toLowerCase())
  );

  const barColors = ["#10B981", "#38BDF8", "#7C5CFF", "#F59E0B"];

  return (
    <div className="space-y-7 pb-12">
      {/* Header */}
      <header className="pt-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-emerald-400 mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Truth Verification Engine (TVAE)</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary">
          How VerifAI Evaluates & Scores Sources
        </h1>
        <p className="text-xs sm:text-sm text-ink-secondary mt-1 max-w-3xl">
          Instead of opaque PageRank or SEO popularity, every portal in VerifAI passes through a transparent 5-stage evaluation pipeline yielding an auditable 0–100 Trust Layer Index.
        </p>
      </header>

      {/* Honest Epistemic Guardrail */}
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-ink-secondary leading-relaxed">
          <strong className="text-ink-primary">Epistemic Honesty:</strong>{" "}
          {data.epistemic_note}
        </div>
      </div>

      {/* Interactive 5-Stage Verification Pipeline */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-ink-primary">
              5-Stage Verification Architecture
            </h2>
            <p className="text-xs text-ink-secondary">
              Select any stage to inspect its scoring weight and runtime mechanics.
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-400">
            Directory Mean: {data.avg_trust_score}/100 across {data.total_sources} portals
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {data.stages.map((stage) => {
            const active = stage.step === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.step)}
                className={`text-left rounded-xl p-3 border transition-all ${
                  active
                    ? "bg-accent-soft border-accent/50"
                    : "bg-surface-2/60 border-hairline hover:bg-surface-2 hover:border-strong"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={active ? "text-accent font-semibold" : "text-ink-muted"}>
                    STAGE 0{stage.step}
                  </span>
                  <span className="text-ink-muted">{stage.max_points} pts</span>
                </div>
                <div className="mt-1.5 font-display text-xs font-bold text-ink-primary leading-snug">
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>

        {currentStage && (
          <motion.div
            key={currentStage.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-surface-2/70 border border-hairline p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="md:col-span-2 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-accent">
                  Stage {currentStage.step} of 5
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  {currentStage.status}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-ink-primary">
                {currentStage.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-relaxed">
                {currentStage.summary}
              </p>
            </div>
            <div className="rounded-lg bg-surface-1 border border-hairline p-3.5 space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                Verification Mechanics
              </div>
              <p className="text-[11px] text-ink-secondary leading-relaxed">
                {currentStage.mechanics}
              </p>
            </div>
          </motion.div>
        )}
      </section>

      {/* Telemetry Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-surface-1 border border-hairline p-5">
          <h3 className="font-display text-sm font-bold text-ink-primary">
            Trust Layer Score Distribution
          </h3>
          <p className="text-xs text-ink-muted mb-4">
            Score spread across all {data.total_sources} indexed institutional portals
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.score_distribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="bucket"
                  tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  axisLine={{ stroke: "var(--border-hairline)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(124, 92, 255, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "var(--bg-surface-2)",
                    borderColor: "var(--border-strong)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {data.score_distribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3">
          <div>
            <h3 className="font-display text-sm font-bold text-ink-primary">
              Domain Authority & Verification Tiers
            </h3>
            <p className="text-xs text-ink-muted">
              Breakdown by sovereign TLD classification and curation tier
            </p>
          </div>
          <div className="space-y-2.5 pt-1">
            {data.domain_tiers.map((dt) => {
              const pct = Math.round((dt.count / data.total_sources) * 100);
              return (
                <div key={dt.tier} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-primary font-medium">{dt.tier}</span>
                    <span className="font-mono text-ink-secondary tabular-nums">
                      {dt.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Live Source Auditor */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5">
        <div className="space-y-3">
          <div>
            <h3 className="font-display text-sm font-bold text-ink-primary">
              Live Source Trust Auditor
            </h3>
            <p className="text-xs text-ink-muted">
              Select any indexed portal to inspect its exact score calculation.
            </p>
          </div>
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-surface-2 border border-hairline">
            <Search className="w-3.5 h-3.5 text-ink-muted" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter portals…"
              className="w-full bg-transparent text-xs text-ink-primary placeholder:text-ink-muted outline-none"
            />
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
            {filteredSources.map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setSelectedSourceId(src.id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                  src.id === auditedSource?.id
                    ? "bg-accent-soft border border-accent/40 text-ink-primary"
                    : "hover:bg-surface-2 text-ink-secondary"
                }`}
              >
                <span className="truncate font-medium">{src.title}</span>
                <span className="font-mono text-[11px] text-emerald-400 shrink-0 tabular-nums">
                  {src.trust_score}
                </span>
              </button>
            ))}
          </div>
        </div>

        {auditedSource && (
          <div className="rounded-xl bg-surface-2/40 border border-hairline p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-accent">
                  {auditedSource.domain} · {auditedSource.country}
                </span>
                <h4 className="font-display text-lg font-bold text-ink-primary mt-0.5">
                  {auditedSource.title}
                </h4>
              </div>
              <div className="flex items-center gap-3">
                <TrustScoreRing
                  score={auditedSource.trust_score}
                  tierCode={auditedSource.tier_code}
                  size="md"
                  showLabel
                />
                <a
                  href={auditedSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-surface-1 border border-hairline text-ink-secondary hover:text-ink-primary"
                  aria-label="Open external portal"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
            <TrustBreakdownPanel
              profile={auditedSource.trust_profile}
              onSelectSource={onInspectSource}
            />
          </div>
        )}
      </section>
    </div>
  );
};
