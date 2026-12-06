import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Compass,
  ArrowRight,
  ExternalLink,
  Bookmark,
  Loader2,
  MapPin,
  Route,
  Layers,
} from "lucide-react";
import { fetchDiscover } from "@/lib/api";
import type { DiscoverResponse, SourceDocument } from "@/types";
import { TrustScoreRing } from "@/components/TrustScoreRing";

interface DiscoverViewProps {
  savedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onInspectSource: (id: string) => void;
  onRunSearch: (query: string, category?: string, country?: string) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  savedIds,
  onToggleSave,
  onInspectSource,
  onRunSearch,
}) => {
  const [data, setData] = useState<DiscoverResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    fetchDiscover()
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 gap-2.5 text-sm text-ink-secondary">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        <span>Loading guided discovery…</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-5 text-sm text-amber-300">
        {error || "Could not load guided discovery."}
      </div>
    );
  }

  const activeSpotlight: SourceDocument | undefined =
    data.spotlight[spotlightIdx] || data.spotlight[0];

  return (
    <div className="space-y-9 pb-14">
      <header className="pt-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-2">
          <Compass className="w-4 h-4" />
          <span>Guided Discovery</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
          Explore by Subject & Region
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-2xl leading-relaxed">
          Browse verified portals organized into thematic channels and multi-source verification journeys.
        </p>
      </header>

      {/* Featured Spotlight */}
      {activeSpotlight && (
        <motion.section
          key={activeSpotlight.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-surface-1 border border-hairline p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-accent-soft text-accent border border-accent/25">
                  Featured Portal
                </span>
                <span className="font-mono text-xs text-ink-muted">
                  {activeSpotlight.domain} · {activeSpotlight.country}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-primary">
                {activeSpotlight.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                {activeSpotlight.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onInspectSource(activeSpotlight.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
                >
                  <span>Inspect Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={activeSpotlight.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-hairline text-sm font-medium text-ink-primary transition-colors"
                >
                  <span>Visit Website</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onToggleSave(activeSpotlight.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface-2 border border-hairline text-sm text-ink-secondary hover:text-ink-primary"
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      savedIds.has(activeSpotlight.id) ? "fill-current text-accent" : ""
                    }`}
                  />
                  <span>{savedIds.has(activeSpotlight.id) ? "Saved" : "Save"}</span>
                </button>
              </div>
            </div>

            <div className="flex lg:flex-col items-center lg:items-end justify-between gap-4 shrink-0">
              <TrustScoreRing
                score={activeSpotlight.trust_score}
                tierCode={activeSpotlight.tier_code}
                size="lg"
                showLabel
              />
              <div className="flex flex-wrap gap-2">
                {data.spotlight.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSpotlightIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      idx === spotlightIdx
                        ? "bg-accent-soft border-accent/40 text-accent"
                        : "bg-surface-2 border-hairline text-ink-muted hover:text-ink-primary"
                    }`}
                  >
                    {item.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Deep Research Journeys */}
      <section className="space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Route className="w-4 h-4" />
            <span>Guided Journeys</span>
          </div>
          <h2 className="font-display text-xl font-bold text-ink-primary mt-1">
            Multi-Source Cross-Check Paths
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {data.journeys.map((journey) => (
            <div
              key={journey.id}
              className="rounded-2xl bg-surface-1 border border-hairline p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <span className="text-xs font-semibold text-accent">
                  {journey.duration}
                </span>
                <h3 className="font-display text-base font-bold text-ink-primary mt-1">
                  {journey.title}
                </h3>
                <p className="text-sm text-ink-secondary mt-1.5 leading-relaxed">
                  {journey.description}
                </p>
              </div>
              <div className="space-y-2">
                {journey.steps.map((step, i) => (
                  <button
                    key={step.source_id}
                    type="button"
                    onClick={() => onInspectSource(step.source_id)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-2/70 hover:bg-surface-2 border border-hairline text-sm text-ink-secondary hover:text-ink-primary transition-colors group"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-accent font-semibold">
                        0{i + 1}
                      </span>
                      <span className="font-medium">{step.label}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-accent" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Subject Rails */}
      <div className="space-y-8">
        {data.rails.map((rail) => (
          <section key={rail.id} className="space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-accent">
                  {rail.tag}
                </span>
                <h2 className="font-display text-xl font-bold text-ink-primary mt-0.5">
                  {rail.title}
                </h2>
                <p className="text-sm text-ink-secondary mt-0.5">{rail.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onRunSearch("", rail.items[0]?.category || "All", "All")
                }
                className="self-start sm:self-end text-sm font-semibold text-accent hover:underline inline-flex items-center gap-1"
              >
                <span>Open in Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {rail.items.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-surface-1 border border-hairline hover:border-strong p-4.5 p-5 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                        <MapPin className="w-3.5 h-3.5 text-sky-400" />
                        {item.country}
                      </span>
                      <TrustScoreRing
                        score={item.trust_score}
                        tierCode={item.tier_code}
                        size="sm"
                      />
                    </div>
                    <h3 className="font-display text-[15px] font-bold text-ink-primary mt-3 group-hover:text-accent transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-ink-secondary mt-1.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-hairline flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-ink-muted truncate">
                      {item.domain}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectSource(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-surface-3 border border-hairline text-xs font-medium text-ink-secondary hover:text-ink-primary"
                      >
                        Details
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.title}`}
                        className="p-2 rounded-lg bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Category Matrix */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-primary mb-3.5">
          <Layers className="w-4 h-4 text-accent" />
          <span>Browse all {data.categories.length - 1} categories</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.categories
            .filter((c) => c !== "All")
            .map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onRunSearch("", cat, "All")}
                className="px-3.5 py-2 rounded-xl bg-surface-2 hover:bg-accent-soft border border-hairline hover:border-accent/40 text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
              >
                {cat}
              </button>
            ))}
        </div>
      </section>
    </div>
  );
};
