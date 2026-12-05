import React from "react";
import { History, ArrowRight, Search } from "lucide-react";
import type { ViewId } from "@/types";

interface HistoryViewProps {
  history: string[];
  onRerun: (query: string) => void;
  onNavigate: (view: ViewId) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onRerun,
  onNavigate,
}) => {
  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <header className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-accent mb-2">
            <History className="w-3.5 h-3.5" />
            <span>Account Telemetry</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary">
            Search History
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1">
            Your latest 12 searches persisted in your account. Select any query to run it again.
          </p>
        </div>
        <span className="font-mono text-xs text-ink-muted">
          {history.length} recent {history.length === 1 ? "search" : "searches"}
        </span>
      </header>

      {history.length === 0 ? (
        <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
            <History className="w-5 h-5" />
          </div>
          <h2 className="font-display text-base font-bold text-ink-primary">
            No search history yet
          </h2>
          <p className="text-xs text-ink-secondary">
            Submitted searches will be recorded here for quick re-entry.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("search")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Start Searching</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map((item) => (
            <div
              key={item}
              className="rounded-xl bg-surface-1 border border-hairline px-4 py-3 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onRerun(item)}
                className="flex-1 flex items-center gap-2.5 text-left text-sm font-medium text-ink-primary hover:text-accent transition-colors min-w-0"
              >
                <History className="w-4 h-4 text-ink-muted shrink-0" />
                <span className="truncate">{item}</span>
              </button>
              <button
                type="button"
                onClick={() => onRerun(item)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-soft text-accent hover:bg-accent hover:text-white text-xs font-medium transition-colors shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
