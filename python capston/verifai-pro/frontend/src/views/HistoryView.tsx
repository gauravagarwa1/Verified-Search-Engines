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
    <div className="space-y-6 pb-14 max-w-3xl">
      <header className="pt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-2">
            <History className="w-4 h-4" />
            <span>Recent Activity</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
            Search History
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-1.5">
            Your latest 12 searches persisted in your account. Select any query to run it again.
          </p>
        </div>
        <span className="font-mono text-sm text-ink-muted">
          {history.length} recent {history.length === 1 ? "search" : "searches"}
        </span>
      </header>

      {history.length === 0 ? (
        <div className="rounded-2xl bg-surface-1 border border-dashed border-strong p-10 text-center space-y-3.5">
          <div className="w-11 h-11 rounded-xl bg-surface-2 border border-hairline mx-auto flex items-center justify-center text-ink-muted">
            <History className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink-primary">
            No search history yet
          </h2>
          <p className="text-sm text-ink-secondary">
            Submitted searches will be recorded here for quick re-entry.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("search")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold"
          >
            <Search className="w-4 h-4" />
            <span>Start Searching</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {history.map((item) => (
            <div
              key={item}
              className="rounded-xl bg-surface-1 border border-hairline px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onRerun(item)}
                className="flex-1 flex items-center gap-3 text-left text-[15px] font-medium text-ink-primary hover:text-accent transition-colors min-w-0"
              >
                <History className="w-4 h-4 text-ink-muted shrink-0" />
                <span className="truncate">{item}</span>
              </button>
              <button
                type="button"
                onClick={() => onRerun(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent hover:bg-accent hover:text-white text-sm font-medium transition-colors shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
