import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ShieldCheck,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Search,
  ExternalLink,
  Globe2,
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

const KNOWN_OFFICIAL_SUFFIXES = [
  ".gov.in",
  ".nic.in",
  ".gov",
  ".gov.uk",
  ".gov.au",
  ".govt.nz",
  ".gov.sg",
  ".gov.br",
  ".gov.za",
  ".gc.ca",
  ".go.jp",
  ".europa.eu",
  ".edu",
  ".ac.in",
];

export const VerifyView: React.FC<VerifyViewProps> = ({ onInspectSource }) => {
  const [data, setData] = useState<VerificationOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState(1);
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [filterText, setFilterText] = useState("");
  const [domainProbe, setDomainProbe] = useState("");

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
      <div className="flex items-center justify-center py-24 gap-2.5 text-sm text-ink-secondary">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        <span>Loading verification overview…</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-5 text-sm text-amber-300">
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

  // Quick Domain Checker
  const cleanDomain = domainProbe
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0];

  const indexedMatch = cleanDomain
    ? data.sources.find(
        (s) =>
          s.domain.toLowerCase() === cleanDomain ||
          s.domain.toLowerCase().endsWith("." + cleanDomain)
      )
    : undefined;

  const hasOfficialTld = cleanDomain
    ? KNOWN_OFFICIAL_SUFFIXES.some((suf) => cleanDomain.endsWith(suf))
    : false;

  const barColors = ["#10B981", "#38BDF8", "#725BF7", "#F59E0B"];

  return (
    <div className="space-y-8 pb-14">
      <header className="pt-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Truth Verification Engine</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
          How VerifAI Scores Source Trust
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-3xl leading-relaxed">
          Every portal in the VerifAI index is evaluated across five transparent stages, producing an auditable 0–100 Trust Score instead of opaque SEO rankings.
        </p>
      </header>

      {/* Honest Scope Disclosure */}
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm text-ink-secondary leading-relaxed">
          <strong className="text-ink-primary">Transparency Note:</strong>{" "}
          {data.epistemic_note}
        </p>
      </div>

      {/* Quick Domain Lookup */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink-primary">
              Check a Domain Against the Directory
            </h2>
            <p className="text-sm text-ink-secondary">
              Enter a hostname or URL (such as <code className="font-mono text-xs text-accent">uidai.gov.in</code> or <code className="font-mono text-xs text-accent">who.int</code>) to check its index status.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-surface-2 border border-hairline focus-within:border-accent">
            <Globe2 className="w-4 h-4 text-ink-muted shrink-0" />
            <input
              type="text"
              value={domainProbe}
              onChange={(e) => setDomainProbe(e.target.value)}
              placeholder="e.g. who.int, nasa.gov, uidai.gov.in, or example.com"
              className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted outline-none"
            />
          </div>
          {domainProbe && (
            <button
              type="button"
              onClick={() => setDomainProbe("")}
              className="px-4 py-2.5 rounded-xl bg-surface-2 border border-hairline text-sm font-medium text-ink-secondary hover:text-ink-primary"
            >
              Clear
            </button>
          )}
        </div>

        {cleanDomain && (
          <div className="rounded-xl bg-surface-2/70 border border-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {indexedMatch ? (
              <>
                <div>
                  <div className="text-xs font-semibold text-emerald-400">
                    Verified in VerifAI Directory · {indexedMatch.verification_tier}
                  </div>
                  <div className="text-base font-bold text-ink-primary mt-0.5">
                    {indexedMatch.title} ({indexedMatch.domain})
                  </div>
                  <div className="text-sm text-ink-secondary mt-0.5">
                    Publisher: {indexedMatch.publisher}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <TrustScoreRing
                    score={indexedMatch.trust_score}
                    tierCode={indexedMatch.tier_code}
                    size="md"
                    showLabel
                  />
                  <button
                    type="button"
                    onClick={() => onInspectSource(indexedMatch.id)}
                    className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-semibold"
                  >
                    Inspect
                  </button>
                </div>
              </>
            ) : (
              <div>
                <div className="text-xs font-semibold text-amber-400">
                  Not currently indexed in VerifAI directory
                </div>
                <div className="text-sm text-ink-primary mt-1">
                  {hasOfficialTld
                    ? `“${cleanDomain}” uses a recognized government or academic TLD suffix, but it has not been curated into this directory yet.`
                    : `“${cleanDomain}” is not in the VerifAI curated directory and does not use a sovereign government suffix. Exercise caution and verify the publisher independently.`}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5-Stage Pipeline */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink-primary">
              5-Stage Verification Architecture
            </h2>
            <p className="text-sm text-ink-secondary">
              Select a stage to view how points are awarded and audited.
            </p>
          </div>
          <span className="font-mono text-sm font-medium text-emerald-400">
            Directory Mean: {data.avg_trust_score}/100 ({data.total_sources} portals)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {data.stages.map((stage) => {
            const active = stage.step === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.step)}
                className={`text-left rounded-xl p-3.5 border transition-all ${
                  active
                    ? "bg-accent-soft border-accent/55"
                    : "bg-surface-2/60 border-hairline hover:bg-surface-2 hover:border-strong"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className={active ? "text-accent font-semibold" : "text-ink-muted"}>
                    0{stage.step}
                  </span>
                  <span className="text-ink-muted">{stage.max_points} pts</span>
                </div>
                <div className="mt-2 font-display text-sm font-bold text-ink-primary leading-snug">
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
            className="rounded-xl bg-surface-2/70 border border-hairline p-5 grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            <div className="md:col-span-2 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-accent">
                  Stage {currentStage.step} of 5
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {currentStage.status}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-ink-primary">
                {currentStage.title}
              </h3>
              <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                {currentStage.summary}
              </p>
            </div>
            <div className="rounded-xl bg-surface-1 border border-hairline p-4 space-y-1.5">
              <div className="text-xs font-semibold text-ink-muted">
                How it works
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {currentStage.mechanics}
              </p>
            </div>
          </motion.div>
        )}
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6">
          <h3 className="font-display text-base font-bold text-ink-primary">
            Trust Score Distribution
          </h3>
          <p className="text-sm text-ink-muted mb-4">
            Score spread across all {data.total_sources} indexed portals
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.score_distribution} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <XAxis
                  dataKey="bucket"
                  tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border-hairline)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(114, 91, 247, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "var(--bg-surface-2)",
                    borderColor: "var(--border-strong)",
                    borderRadius: "10px",
                    fontSize: "13px",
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

        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-ink-primary">
              Domain Authority Tiers
            </h3>
            <p className="text-sm text-ink-muted">
              Breakdown by sovereign TLD classification
            </p>
          </div>
          <div className="space-y-3">
            {data.domain_tiers.map((dt) => {
              const pct = Math.round((dt.count / data.total_sources) * 100);
              return (
                <div key={dt.tier} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-primary font-medium">{dt.tier}</span>
                    <span className="font-mono text-xs text-ink-secondary tabular-nums">
                      {dt.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-2 overflow-hidden">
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

      {/* Live Source Trust Auditor */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-6">
        <div className="space-y-3">
          <div>
            <h3 className="font-display text-base font-bold text-ink-primary">
              Inspect Any Indexed Portal
            </h3>
            <p className="text-sm text-ink-muted">
              Select a source to inspect its exact score calculation.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-surface-2 border border-hairline">
            <Search className="w-4 h-4 text-ink-muted" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter portals…"
              className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted outline-none"
            />
          </div>
          <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
            {filteredSources.map((src) => (
              <button
                key={src.id}
                type="button"
                onClick={() => setSelectedSourceId(src.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                  src.id === auditedSource?.id
                    ? "bg-accent-soft border border-accent/40 text-ink-primary"
                    : "hover:bg-surface-2 text-ink-secondary"
                }`}
              >
                <span className="truncate font-medium">{src.title}</span>
                <span className="font-mono text-xs font-semibold text-emerald-400 shrink-0 tabular-nums">
                  {src.trust_score}
                </span>
              </button>
            ))}
          </div>
        </div>

        {auditedSource && (
          <div className="rounded-xl bg-surface-2/40 border border-hairline p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-accent">
                  {auditedSource.domain} · {auditedSource.country}
                </span>
                <h4 className="font-display text-xl font-bold text-ink-primary mt-0.5">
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
                  className="p-2.5 rounded-lg bg-surface-1 border border-hairline text-ink-secondary hover:text-ink-primary"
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
