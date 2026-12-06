import React, { useState } from "react";
import { Bookmark, Compass, Download, Check } from "lucide-react";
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
  const [exported, setExported] = useState(false);

  const handleExportMarkdown = () => {
    const lines = [
      "# VerifAI Saved Verified Sources",
      "",
      ...saved.map(
        (s, i) =>
          `${i + 1}. **${s.title}** (${s.domain}) — Trust Score: ${s.trust_score}/100  \n   Publisher: ${s.publisher} · ${s.country} · ${s.url}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "verifai-saved-sources.md";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2000);
  };

  return (
    <div className="space-y-6 pb-14 max-w-4xl">
      <header className="pt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-2">
            <Bookmark className="w-4 h-4" />
            <span>Saved Library</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
            Saved Verified Sources
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-1.5">
            Bookmarked institutional portals linked to your VerifAI account.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-sm text-ink-muted">
            {saved.length} {saved.length === 1 ? "source" : "sources"}
          </span>
          {saved.length > 0 && (
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-1 hover:bg-surface-2 border border-hairline text-sm font-medium text-ink-primary transition-colors"
            >
              {exported ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4" />}
              <span>{exported ? "Exported" : "Export .md"}</span>
            </button>
          )}
        </div>
      </header>

      {saved.length === 0 ? (
        <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3.5">
          <div className="w-11 h-11 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink-primary">
            No saved portals yet
          </h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Bookmark any institutional portal from Search or Guided Discovery to build your personal reference library.
          </p>
          <div className="flex justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("search")}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold"
            >
              Explore Sources
            </button>
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-2 border border-hairline text-sm font-medium text-ink-primary"
            >
              <Compass className="w-4 h-4" />
              <span>Guided Discovery</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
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
