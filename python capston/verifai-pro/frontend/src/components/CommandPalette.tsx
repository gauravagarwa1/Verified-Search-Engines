import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Compass,
  ShieldCheck,
  Sparkles,
  Bookmark,
  History,
  Settings,
  Info,
  ArrowRight,
} from "lucide-react";
import type { ViewId } from "@/types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: ViewId) => void;
  onRunSearch: (query: string) => void;
  recentHistory: string[];
}

const QUICK_NAV: { id: ViewId; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: "search", label: "Search Home", desc: "Verified source & concept search", icon: <Search className="w-4 h-4" /> },
  { id: "discover", label: "Guided Discovery", desc: "Curated knowledge rails & journeys", icon: <Compass className="w-4 h-4" /> },
  { id: "verify", label: "Truth Verification Engine", desc: "5-stage Trust Layer Index audit", icon: <ShieldCheck className="w-4 h-4" /> },
  { id: "assistant", label: "AI Prompt Assistant", desc: "Refine queries & research questions", icon: <Sparkles className="w-4 h-4" /> },
  { id: "saved", label: "Saved Research", desc: "Bookmarked institutional portals", icon: <Bookmark className="w-4 h-4" /> },
  { id: "history", label: "Search History", desc: "Recent account queries", icon: <History className="w-4 h-4" /> },
  { id: "settings", label: "Profile & Settings", desc: "Theme & account preferences", icon: <Settings className="w-4 h-4" /> },
  { id: "about", label: "About VerifAI", desc: "Black Hole architecture & scope", icon: <Info className="w-4 h-4" /> },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onNavigate,
  onRunSearch,
  recentHistory,
}) => {
  const [input, setInput] = useState("");

  useEffect(() => {
    if (open) setInput("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const trimmed = input.trim();
  const filteredNav = QUICK_NAV.filter(
    (item) =>
      !trimmed ||
      item.label.toLowerCase().includes(trimmed.toLowerCase()) ||
      item.desc.toLowerCase().includes(trimmed.toLowerCase())
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4" role="dialog" aria-modal="true" aria-label="Command palette">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-surface-1 border border-strong shadow-2xl overflow-hidden"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (trimmed) {
                  onRunSearch(trimmed);
                  onClose();
                }
              }}
              className="flex items-center gap-3 px-4 py-3.5 border-b border-hairline"
            >
              <Search className="w-4 h-4 text-accent shrink-0" />
              <input
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search verified sources or jump to a workspace view…"
                className="flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted outline-none"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface-2 border border-hairline text-ink-muted">
                ESC
              </kbd>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
              {trimmed && (
                <button
                  type="button"
                  onClick={() => {
                    onRunSearch(trimmed);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-accent-soft border border-accent/30 text-left text-xs font-medium text-ink-primary hover:bg-accent/20 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-accent" />
                    Search VerifAI for “{trimmed}”
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-accent" />
                </button>
              )}

              {recentHistory.length > 0 && !trimmed && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    Recent Searches
                  </div>
                  <div className="space-y-0.5">
                    {recentHistory.slice(0, 3).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          onRunSearch(q);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-ink-secondary hover:text-ink-primary hover:bg-surface-2 transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <History className="w-3.5 h-3.5 text-ink-muted" />
                          {q}
                        </span>
                        <span className="text-[10px] font-mono text-ink-muted">Run</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                  Workspace Navigation
                </div>
                <div className="space-y-0.5">
                  {filteredNav.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-surface-2 transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-ink-muted group-hover:text-accent transition-colors">
                          {item.icon}
                        </span>
                        <div>
                          <div className="text-xs font-medium text-ink-primary">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-ink-muted">{item.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-ink-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
