import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Search,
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
  BookOpen,
  X,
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
  { label: "Doctor", query: "Doctor", category: "All" },
  { label: "Aadhaar services", query: "Aadhaar", category: "Identity & Citizen Services" },
  { label: "Space research", query: "space science", category: "Science & Technology" },
  { label: "Scholarships", query: "scholarship", category: "Education & Research" },
  { label: "Official datasets", query: "data statistics", category: "Data & Statistics" },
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
    <div className="space-y-7 pb-12">
      {/* Focused Search Hero */}
      <section className="pt-3 sm:pt-5">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-3">
            <span className="w-5 h-0.5 bg-accent rounded-full" />
            <span>Curated Official Source Search</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.1] text-ink-primary">
            Search the source.{" "}
            <span className="text-accent">Verify the origin.</span>
          </h1>
          <p className="mt-3 text-base text-ink-secondary max-w-2xl leading-relaxed">
            Explore {stats.sources} official government and institutional portals across {stats.countries} jurisdictions, scored transparently on provenance and cross-reference corroboration.
          </p>
        </div>

        {/* Primary Search Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch(query, category, country);
          }}
          className="mt-6 max-w-4xl rounded-2xl bg-surface-1 border border-hairline focus-within:border-accent/70 transition-colors p-2.5 shadow-sm"
        >
          <div className="flex items-center gap-3 px-3">
            <Search className="w-5 h-5 text-accent shrink-0" />
            <input
              id="searchInput"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search “Doctor”, “Aadhaar”, “WHO”, “ISRO”, or “scholarship”…"
              aria-label="Search curated verified sources"
              className="w-full bg-transparent py-3 text-base text-ink-primary placeholder:text-ink-muted outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={onResetAll}
                className="text-sm text-ink-muted hover:text-ink-primary px-2.5 py-1.5 rounded-lg hover:bg-surface-2 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              id="searchBtn"
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors shrink-0"
            >
              <span>Search</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-hairline px-3 pb-1 flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink-muted">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4" />
                Official portal directory
              </span>
              <span className="hidden sm:inline">·</span>
              <span>0–100 Trust Score</span>
              <span className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={() => onNavigate("assistant")}
                className="text-accent hover:underline font-medium"
              >
                Refine query in Assistant →
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{showFilters ? "Hide filters" : "Filters"}</span>
            </button>
          </div>
        </form>

        {/* Quick Topic Prompts & Active Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2 max-w-4xl">
          <span className="text-xs font-medium text-ink-muted mr-1">
            Try:
          </span>
          {DISCOVERY_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSubmitSearch(item.query, item.category, "All")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-strong text-[13px] font-medium text-ink-secondary hover:text-ink-primary transition-colors"
            >
              <span>{item.label}</span>
            </button>
          ))}

          {(category !== "All" || country !== "All") && (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {country !== "All" && (
                <button
                  type="button"
                  onClick={() => onFilterChange({ country: "All" })}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent/35 text-xs font-medium text-accent"
                >
                  <span>Region: {country}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              {category !== "All" && (
                <button
                  type="button"
                  onClick={() => onFilterChange({ category: "All" })}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent/35 text-xs font-medium text-accent"
                >
                  <span>{category}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Compact Directory Summary Strip (when browsing home) */}
      {!query && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-4xl">
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Indexed Sources</span>
              <Layers className="w-4 h-4 text-accent" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-primary">
              {stats.sources}
            </div>
            <div className="text-[13px] text-ink-muted mt-0.5">Curated official portals</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Jurisdictions</span>
              <Globe2 className="w-4 h-4 text-sky-400" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-primary">
              {stats.countries}
            </div>
            <div className="text-[13px] text-ink-muted mt-0.5">{stats.india_sources} Indian + global hubs</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Average Trust</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-primary">
              {stats.avg_trust}/100
            </div>
            <div className="text-[13px] text-ink-muted mt-0.5">Audited sovereign domains</div>
          </div>
          <div className="rounded-xl bg-surface-1 border border-hairline p-4">
            <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
              <span>Categories</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-primary">
              {stats.categories}
            </div>
            <div className="text-[13px] text-ink-muted mt-0.5">Structured topic clusters</div>
          </div>
        </section>
      )}

      {/* Collapsible Filter Toolbar */}
      {showFilters && (
        <motion.section
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl rounded-xl bg-surface-1 border border-hairline p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-muted">
              Country / Jurisdiction
            </span>
            <select
              value={country}
              onChange={(e) => onFilterChange({ country: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-muted">
              Category
            </span>
            <select
              value={category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-ink-muted">
              Sort Order
            </span>
            <select
              value={sort}
              onChange={(e) => onFilterChange({ sort: e.target.value })}
              className="rounded-lg bg-surface-2 border border-hairline px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent"
            >
              <option value="relevance">Relevance & Trust</option>
              <option value="trust">Highest Trust Score</option>
              <option value="title">Name A–Z</option>
              <option value="country">Jurisdiction</option>
            </select>
          </label>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline px-3.5 py-2.5 text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </motion.section>
      )}

      {/* Main Results + Right Context Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_330px] gap-6 items-start">
        <div className="space-y-5 min-w-0">
          {/* Broad-Query Topic Classification */}
          {classification && (
            <TopicClassifier
              classification={classification}
              activeCategory={category}
              onSelectPath={handleSelectPath}
            />
          )}

          {/* Grounded Directory Overview */}
          {synthesis && (
            <section className="rounded-2xl bg-surface-1 border border-hairline p-5 sm:p-6 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400">
                  <BookOpen className="w-4 h-4" />
                  <span>Verified Directory Overview</span>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-emerald-400">
                  Mean Trust: {synthesis.avg_trust}/100
                </span>
              </div>
              <p className="text-sm sm:text-[15px] text-ink-primary leading-relaxed">
                {synthesis.summary}
              </p>
              <div className="flex flex-wrap gap-2">
                {synthesis.citations.map((cit) => (
                  <button
                    key={cit.id}
                    type="button"
                    onClick={() => onInspectSource(cit.id)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-xs text-ink-secondary hover:text-ink-primary transition-colors"
                  >
                    <span className="font-mono text-accent font-semibold">[{cit.index}]</span>
                    <span className="truncate max-w-[180px] font-medium">{cit.title}</span>
                    <span className="font-mono text-emerald-400">{cit.trust_score}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-muted border-t border-hairline pt-3">
                {synthesis.disclaimer}
              </p>
            </section>
          )}

          {/* Results Header */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-ink-primary">
                {query ? `Verified sources for “${query}”` : "Curated official portals"}
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                {category !== "All" || country !== "All"
                  ? `Filtered by ${country !== "All" ? country : "All jurisdictions"} · ${category}`
                  : "Ranked by domain authority, relevance, and Trust Score"}
              </p>
            </div>
            <span className="font-mono text-sm font-medium tabular-nums text-ink-secondary shrink-0">
              {loading ? "Searching…" : `${results.length} sources`}
            </span>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="rounded-xl bg-surface-1 border border-hairline p-6 flex items-center gap-3 text-sm text-ink-secondary">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              <span>Searching curated sources…</span>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-center gap-2.5 text-sm text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && results.length === 0 && (
            <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-ink-primary">
                No matching portal found
              </h3>
              <p className="text-sm text-ink-secondary max-w-md mx-auto">
                VerifAI searches its curated directory of {stats.sources} official portals. Try broadening your keyword, resetting filters, or opening the Research Assistant.
              </p>
              <div className="flex justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onResetAll}
                  className="px-4 py-2 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-sm font-medium text-ink-primary"
                >
                  Reset search
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("assistant")}
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium"
                >
                  Open Assistant
                </button>
              </div>
            </div>
          )}

          {/* Results List */}
          {!loading && !error && results.length > 0 && (
            <div className="space-y-3.5">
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
          <div className="rounded-2xl bg-surface-1 border border-hairline p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="font-display text-sm font-bold text-ink-primary">
                Popular Tracks
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("discover")}
                className="text-xs font-medium text-accent hover:underline"
              >
                Explore all →
              </button>
            </div>
            <div className="space-y-2">
              {featured.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => onSubmitSearch(f.query, f.category, "All")}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-hairline text-left transition-colors group"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink-primary group-hover:text-accent truncate">
                      {f.label}
                    </div>
                    <div className="text-xs text-ink-muted truncate mt-0.5">{f.category}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-surface-1 border border-hairline p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-ink-primary">
                <Clock className="w-4 h-4 text-ink-muted" />
                Recent Searches
              </span>
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-xs font-medium text-accent hover:underline"
              >
                View all
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-sm text-ink-muted">Your recent queries will appear here.</p>
            ) : (
              <div className="space-y-1">
                {history.slice(0, 5).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSubmitSearch(item, "All", "All")}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-ink-secondary hover:text-ink-primary hover:bg-surface-2 transition-colors text-left"
                  >
                    <span className="truncate">{item}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>How Trust Score works</span>
            </div>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              Every portal is scored across Domain Reputation (40), Metadata Provenance (20), Peer Cross-Reference (20), and Human Curation (20).
            </p>
            <button
              type="button"
              onClick={() => onNavigate("verify")}
              className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1 pt-0.5"
            >
              <span>Inspect Verification Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
