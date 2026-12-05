import React from "react";
import {
  User,
  Moon,
  Sun,
  ShieldCheck,
  Info,
  Sparkles,
  Compass,
  Layers,
  AlertTriangle,
} from "lucide-react";
import type { DirectoryStats, ThemeMode, UserInfo } from "@/types";
import { BrandMark } from "@/components/BrandMark";

interface SettingsViewProps {
  user: UserInfo;
  theme: ThemeMode;
  savedCount: number;
  historyCount: number;
  onThemeChange: (t: ThemeMode) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  theme,
  savedCount,
  historyCount,
  onThemeChange,
}) => {
  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <header className="pt-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-accent mb-2">
          <User className="w-3.5 h-3.5" />
          <span>Workspace Preferences</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary">
          Profile & Settings
        </h1>
      </header>

      {/* Account Profile */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-accent-soft border border-accent/30 flex items-center justify-center font-display font-bold text-sm text-accent">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-bold text-ink-primary">{user.name}</div>
              <div className="text-xs font-mono text-ink-muted">{user.email}</div>
            </div>
          </div>
          <div className="text-right text-xs text-ink-muted font-mono">
            <div>{savedCount} saved</div>
            <div>{historyCount} searches</div>
          </div>
        </div>
        <p className="text-xs text-ink-muted pt-3 border-t border-hairline">
          Your saved portals and latest 12 searches are stored securely in your VerifAI SQLite workspace account.
        </p>
      </section>

      {/* Reading & Theme Mode */}
      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3">
        <div>
          <h2 className="font-display text-base font-bold text-ink-primary">
            Interface Appearance
          </h2>
          <p className="text-xs text-ink-secondary">
            Switch between Obsidian Midnight for low-glare research and Editorial Alabaster for daytime reading.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => onThemeChange("dark")}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 ${
              theme === "dark"
                ? "bg-accent-soft border-accent/50"
                : "bg-surface-2/60 border-hairline hover:border-strong"
            }`}
          >
            <Moon className="w-4 h-4 text-accent mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-bold text-ink-primary">Obsidian Midnight (Dark)</div>
              <div className="text-[11px] text-ink-muted mt-0.5">
                Deep ink canvas with high-contrast violet & cyan telemetry.
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onThemeChange("light")}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 ${
              theme === "light"
                ? "bg-accent-soft border-accent/50"
                : "bg-surface-2/60 border-hairline hover:border-strong"
            }`}
          >
            <Sun className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-bold text-ink-primary">Alabaster Editorial (Light)</div>
              <div className="text-[11px] text-ink-muted mt-0.5">
                Crisp paper-white reading workspace for long-form verification.
              </div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};

export const AboutView: React.FC<{ stats: DirectoryStats }> = ({ stats }) => {
  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <header className="pt-2 flex items-start gap-4">
        <BrandMark size={44} className="text-ink-primary shrink-0" />
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-accent">
            <Info className="w-3.5 h-3.5" />
            <span>The True Knowledge Engine</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-primary mt-1">
            VerifAI — Search. Verify. Discover.
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-1.5 max-w-2xl leading-relaxed">
            Originally conceived under Project Black Hole, VerifAI is built to replace SEO-driven blue links with verified source provenance, transparent 0–100 trust scoring, and structured knowledge discovery.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="rounded-xl bg-surface-1 border border-hairline p-4 space-y-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="font-display text-sm font-bold text-ink-primary">
            Truth Layer Index
          </h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Scores every indexed portal across Domain Reputation, Provenance Metadata, Peer Cross-Reference, and Human Curation.
          </p>
        </div>
        <div className="rounded-xl bg-surface-1 border border-hairline p-4 space-y-2">
          <Compass className="w-5 h-5 text-accent" />
          <h2 className="font-display text-sm font-bold text-ink-primary">
            Guided Discovery
          </h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Classifies broad queries like “Doctor” into focused knowledge paths and organizes portals into structured research journeys.
          </p>
        </div>
        <div className="rounded-xl bg-surface-1 border border-hairline p-4 space-y-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h2 className="font-display text-sm font-bold text-ink-primary">
            Prompt Intelligence
          </h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Helps students, researchers, and professionals refine broad questions into multi-source, jurisdiction-scoped queries.
          </p>
        </div>
      </div>

      <section className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-ink-muted">
          <Layers className="w-4 h-4 text-accent" />
          <span>Current Index Scope</span>
        </div>
        <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
          This workspace connects directly to the VerifAI curated Flask + SQLite engine indexing{" "}
          <strong className="text-ink-primary">{stats.sources} official portals</strong> across{" "}
          <strong className="text-ink-primary">{stats.countries} jurisdictions</strong> and{" "}
          <strong className="text-ink-primary">{stats.categories} knowledge categories</strong>.
        </p>
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 flex items-start gap-2.5 text-xs text-ink-secondary">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-ink-primary">Important Scope Note:</strong> VerifAI searches its curated directory of official portal homepages rather than crawling every page on the open web. Always inspect the destination domain before acting on sensitive regulatory or medical information.
          </span>
        </div>
      </section>
    </div>
  );
};
