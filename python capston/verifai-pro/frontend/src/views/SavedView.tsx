import React from "react";
import { Bookmark, Compass } from "lucide-react";
import type { SourceDocument, ViewId } from "@/types";
import { SearchResultCard } from "@/components/SearchResultCard";

interface SavedViewProps {
  saved: SourceDocument[];
  onToggleSave: (id: string) => void;
  onInspectSource: (id: string) => void;
  onNavigate: (view: ViewId) => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  saved,
  onToggleSave,
  onInspectSource,
  onNavigate,
}) => {
  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <header className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-accent mb-2">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Personal Research Vault</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary">
            Saved Verified Sources
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Bookmarked portals linked to your VerifAI account.
          </p>
        </div>
        <span className="font-mono text-xs text-ink-muted">
          {saved.length} {saved.length === 1 ? "source" : "sources"} saved
        </span>
      </header>

      {saved.length === 0 ? (
        <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-base font-bold text-ink-primary">
            No saved portals yet
          </h2>
          <p className="text-xs text-ink-secondary max-w-md mx-auto">
            Bookmark any institutional portal from Search or Guided Discovery to build your personal verified reference library.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("search")}
              className="px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium"
            >
              Explore Sources
            </button>
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-2 border border-hairline text-xs font-medium text-ink-primary"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Guided Discovery</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {saved.map((doc, idx) => (
            <SearchResultCard
              key={doc.id}
              doc={doc}
              index={idx}
              isSaved={true}
              onToggleSave={onToggleSave}
              onInspectSource={onInspectSource}
            />
          ))}
        </div>
      )}
    </div>
  );
};
