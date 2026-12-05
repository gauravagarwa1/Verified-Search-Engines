import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Search,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  ArrowRight,
  Clock,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Globe2,
  Layers,
  TrendingUp,
  HelpCircle,
} from "lucide-react";
import type {
  DirectoryStats,
  FeaturedSearch,
  IntentPath,
  SearchResponse,
  ViewId,
} from "@/types";
import { TopicClassifier } from "@/components/TopicClassifier";
import { SearchResultCard } from "@/components/SearchResultCard";

interface SearchViewProps {
  query: string;
  category: string;
  country: string;
  sort: string;
  categories: string[];
  countries: string[];
  featured: FeaturedSearch[];
  stats: DirectoryStats;
  searchData: SearchResponse | null;
  loading: boolean;
  error: string | null;
  savedIds: Set<string>;
  history: string[];
  onQueryChange: (q: string) => void;
  onSubmitSearch: (q?: string, cat?: string, ctry?: string) => void;
  onFilterChange: (next: { category?: string; country?: string; sort?: string }) => void;
  onResetAll: () => void;
  onToggleSave: (id: string) => void;
  onInspectSource: (id: string) => void;
  onNavigate: (view: ViewId) => void;
}

const DISCOVERY_PROMPTS = [
  { label: "Doctor (Topic Classifier)", query: "Doctor", category: "All" },
  { label: "Aadhaar & UIDAI", query: "Aadhaar", category: "Identity & Citizen Services" },
  { label: "Space & Satellites", query: "space science", category: "Science & Technology" },
  { label: "Scholarships", query: "scholarship", category: "Education & Research" },
  { label: "Open Datasets", query: "data statistics", category: "Data & Statistics" },
];

export const SearchView: React.FC<SearchViewProps> = ({
  query,
  category,
  country,
  sort,
  categories,
  countries,
  featured,
  stats,
  searchData,
  loading,
  error,
  savedIds,
  history,
  onQueryChange,
  onSubmitSearch,
  onFilterChange,
  onResetAll,
  onToggleSave,
  onInspectSource,
  onNavigate,
}) => {
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (category !== "All" || country !== "All" || sort !== "relevance") {
      setShowFilters(true);
    }
  }, [category, country, sort]);

  const results = searchData?.results || [];
  const classification = searchData?.classification || null;
  const synthesis = searchData?.synthesis || null;
  const citationMap = new Map(
    (synthesis?.citations || []).map((c) => [c.id, c.index])
  );

  const handleSelectPath = (path: IntentPath) => {
    onSubmitSearch(path.query, path.category, path.country);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Focused Search Hero */}
      <section className="pt-2 sm:pt-4">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-accent mb-2.5">
            <span className="w-4 h-px bg-accent" />
            <span>Verified Knowledge Index</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.03em] leading-[1.12] text-ink-primary">
            Search the source.{" "}
            <span className="text-accent">Verify the origin.</span>
          </h1>
          <p className="mt-2.5 text-sm text-ink-secondary max-w-2xl leading-relaxed">
            Explore {stats.sources} curated official portals across {stats.countries} jurisdictions—scored transparently on provenance, cross-reference corroboration, and institutional authority.
          </p>
        </div>

        {/* Primary Search Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch(query, category, country);
          }}
          className="mt-5 max-w-4xl rounded-2xl bg-surface-1 border border-hairline focus-within:border-accent/60 transition-colors p-2 shadow-sm"
        >
          <div className="flex items-center gap-2.5 px-2.5">
            <Search className="w-5 h-5 text-accent shrink-0" />
            <input
              id="searchInput"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Try “Doctor”, “Aadhaar”, “WHO”, “ISRO”, or “scholarship”…"
              aria-label="Search curated verified sources"
              className="w-full bg-transparent py-2.5 text-sm sm:text-[15px] text-ink-primary placeholder:text-ink-muted outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={onResetAll}
                className="text-xs text-ink-muted hover:text-ink-primary px-2 py-1 rounded-md hover:bg-surface-2 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              id="searchBtn"
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              <span>Search</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2 pt-2 border-t border-hairline px-2.5 pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Curated official directory
              </span>
              <span className="hidden sm:inline">·</span>
              <span>Trust Layer Index 0–100</span>
              <span className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={() => onNavigate("assistant")}
                className="inline-flex items-center gap-1 text-accent hover:underline"
              >
                <Sparkles className="w-3 h-3" />
                Refine with Prompt Assistant
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </form>

        {/* Quick Topic Prompts */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 max-w-4xl">
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-muted mr-1">
            Explore:
          </span>
          {DISCOVERY_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSubmitSearch(item.query, item.category, "All")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-strong text-xs text-ink-secondary hover:text-ink-primary transition-colors"
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Compact Telemetry Strip (when browsing home) */}
      {!query && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl">
          <div className="rounded-xl bg-surface-1 border border-hairline p-3.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              <span>Indexed Sources</span>
              <Layers className="w-3.5 h-3.5 text-accent" />
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-primary">
              {stats.sources}
            </div>
            <div className="text-[11px] text-ink-muted mt-0.5">Curated institutional portals</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-3.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              <span>Jurisdictions</span>
              <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-primary">
              {stats.countries}
            </div>
            <div className="text-[11px] text-ink-muted mt-0.5">{stats.india_sources} Indian + global hubs</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-3.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              <span>Mean Trust Index</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-primary">
              {stats.avg_trust}/100
            </div>
            <div className="text-[11px] text-ink-muted mt-0.5">Audited sovereign TLDs</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-3.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              <span>Knowledge Domains</span>
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold tabular-nums text-ink-primary">
              {stats.categories}
            </div>
            <div className="text-[11px] text-ink-muted mt-0.5">Structured topic clusters</div>
          </div>
        </section>
      )}

      {/* Collapsible Filter Toolbar */}
      {showFilters && (
        <motion.section
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl rounded-xl bg-surface-1 border border-hairline p-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              Country / Jurisdiction
            </span>
            <select
              value={country}
              onChange={(e) => onFilterChange({ country: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-2.5 py-2 text-xs text-ink-primary outline-none focus:border-accent"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-2.5 py-2 text-xs text-ink-primary outline-none focus:border-accent"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
              Sort Order
            </span>
            <select
              value={sort}
              onChange={(e) => onFilterChange({ sort: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-2.5 py-2 text-xs text-ink-primary outline-none focus:border-accent"
            >
              <option value="relevance">Relevance & Trust</option>
              <option value="trust">Highest Trust Score</option>
              <option value="title">Title A–Z</option>
              <option value="country">Jurisdiction</option>
            </select>
          </label>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </motion.section>
      )}

      {/* Main Results + Right Intelligence Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-6 items-start">
        <div className="space-y-4 min-w-0">
          {/* Broad-Query Topic Classification */}
          {classification && (
            <TopicClassifier
              classification={classification}
              activeCategory={category}
              onSelectPath={handleSelectPath}
            />
          )}

          {/* Grounded Directory Synthesis (only when real results exist) */}
          {synthesis && (
            <section className="rounded-2xl bg-surface-1 border border-hairline p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Verified Directory Overview</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-emerald-400">
                  Mean Trust: {synthesis.avg_trust}/100
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-ink-primary leading-relaxed">
                {synthesis.summary}
              </p>
              <div className="flex flex-wrap gap-2">
                {synthesis.citations.map((cit) => (
                  <button
                    key={cit.id}
                    type="button"
                    onClick={() => onInspectSource(cit.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-[11px] text-ink-secondary hover:text-ink-primary transition-colors"
                  >
                    <span className="font-mono text-accent font-semibold">[{cit.index}]</span>
                    <span className="truncate max-w-[160px] font-medium">{cit.title}</span>
                    <span className="font-mono text-[10px] text-emerald-400">{cit.trust_score}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-ink-muted border-t border-hairline pt-2.5">
                {synthesis.disclaimer}
              </p>
            </section>
          )}

          {/* Results Header */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-ink-primary">
                {query ? `Verified sources for “${query}”` : "Curated official portals"}
              </h2>
              <p className="text-xs text-ink-muted">
                {category !== "All" || country !== "All"
                  ? `Filtered by ${country !== "All" ? country : "All jurisdictions"} · ${category}`
                  : "Ranked by provenance, directory relevance, and Trust Layer Index"}
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-ink-secondary shrink-0">
              {loading ? "Searching…" : `${results.length} sources`}
            </span>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="rounded-xl bg-surface-1 border border-hairline p-6 flex items-center gap-3 text-xs text-ink-secondary">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              <span>Evaluating verified directory portals and computing Trust Layer scores…</span>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-center gap-2.5 text-xs text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && results.length === 0 && (
            <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-ink-primary">
                No matching curated portal found
              </h3>
              <p className="text-xs text-ink-secondary max-w-md mx-auto">
                VerifAI searches its curated directory of {stats.sources} official portals. Try broadening your query, resetting filters, or asking the Prompt Assistant for related tracks.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onResetAll}
                  className="px-3.5 py-2 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-xs font-medium text-ink-primary"
                >
                  Reset search
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("assistant")}
                  className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium"
                >
                  Open Prompt Assistant
                </button>
              </div>
            </div>
          )}

          {/* Results List */}
          {!loading && !error && results.length > 0 && (
            <div className="space-y-3">
              {results.map((doc, idx) => (
                <SearchResultCard
                  key={doc.id}
                  doc={doc}
                  index={idx}
                  citationIndex={citationMap.get(doc.id)}
                  isSaved={savedIds.has(doc.id)}
                  onToggleSave={onToggleSave}
                  onInspectSource={onInspectSource}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Context Rail */}
        <aside className="space-y-4">
          {/* Featured Searches */}
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ink-muted">
                Popular Knowledge Tracks
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("discover")}
                className="text-[11px] text-accent hover:underline"
              >
                All rails →
              </button>
            </div>
            <div className="space-y-1.5">
              {featured.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => onSubmitSearch(f.query, f.category, "All")}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-2/60 hover:bg-surface-2 border border-hairline text-left transition-colors group"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-ink-primary group-hover:text-accent truncate">
                      {f.label}
                    </div>
                    <div className="text-[10px] text-ink-muted truncate">{f.category}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Account Searches */}
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <Clock className="w-3.5 h-3.5" />
                Recent Searches
              </span>
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-[11px] text-accent hover:underline"
              >
                Manage
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-ink-muted">Your recent queries will appear here.</p>
            ) : (
              <div className="space-y-1">
                {history.slice(0, 5).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSubmitSearch(item, "All", "All")}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-ink-secondary hover:text-ink-primary hover:bg-surface-2 transition-colors text-left"
                  >
                    <span className="truncate">{item}</span>
                    <ArrowRight className="w-3 h-3 text-ink-muted shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Related Questions / Epistemic Guardrail */}
          <div className="rounded-xl bg-surface-1 border border-hairline p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>How VerifAI scores trust</span>
            </div>
            <p className="text-[11px] text-ink-secondary leading-relaxed">
              Every portal is evaluated across Domain Reputation (40), Metadata Provenance (20), Peer Cross-Reference (20), and Human Directory Curation (20).
            </p>
            <button
              type="button"
              onClick={() => onNavigate("verify")}
              className="text-[11px] font-medium text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>Inspect Verification Engine</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
