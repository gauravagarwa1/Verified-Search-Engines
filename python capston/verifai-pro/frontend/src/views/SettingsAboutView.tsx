import React from "react";
import {
  User,
  Moon,
  Sun,
  ShieldCheck,
  Info,
  MessageSquareText,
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
    <div className="space-y-6 pb-14 max-w-3xl">
      <header className="pt-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent mb-2">
          <User className="w-4 h-4" />
          <span>Account & Display</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary">
          Profile & Settings
        </h1>
      </header>

      <section className="rounded-2xl bg-surface-1 border border-hairline p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-accent-soft border border-accent/30 flex items-center justify-center font-display font-bold text-base text-accent">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-base font-bold text-ink-primary">{user.name}</div>
              <div className="text-sm font-mono text-ink-muted">{user.email}</div>
            </div>
          </div>
          <div className="text-right text-sm text-ink-muted font-mono">
            <div>{savedCount} saved</div>
            <div>{historyCount} searches</div>
          </div>
        </div>
        <p className="text-sm text-ink-muted pt-3.5 border-t border-hairline">
          Your saved portals and latest 12 searches are stored in your VerifAI workspace account.
        </p>
      </section>

      <section className="rounded-2xl bg-surface-1 border border-hairline p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink-primary">
            Interface Appearance
          </h2>
          <p className="text-sm text-ink-secondary mt-0.5">
            Switch between Dark Mode for low-glare research and Light Mode for daytime reading.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <button
            type="button"
            onClick={() => onThemeChange("dark")}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 ${
              theme === "dark"
                ? "bg-accent-soft border-accent/55"
                : "bg-surface-2/60 border-hairline hover:border-strong"
            }`}
          >
            <Moon className="w-5 h-5 text-accent mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-ink-primary">Dark Workspace</div>
              <div className="text-xs text-ink-muted mt-1 leading-relaxed">
                Deep ink canvas with high-contrast text and restrained accent highlights.
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onThemeChange("light")}
            className={`text-left rounded-xl p-4 border transition-all flex items-start gap-3 ${
              theme === "light"
                ? "bg-accent-soft border-accent/55"
                : "bg-surface-2/60 border-hairline hover:border-strong"
            }`}
          >
            <Sun className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-bold text-ink-primary">Light Reading Mode</div>
              <div className="text-xs text-ink-muted mt-1 leading-relaxed">
                Crisp paper-white reading surfaces optimized for long-form verification.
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
    <div className="space-y-7 pb-14 max-w-4xl">
      <header className="pt-3 flex items-start gap-4">
        <BrandMark size={48} className="text-ink-primary shrink-0" />
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent">
            <Info className="w-4 h-4" />
            <span>About VerifAI</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-primary mt-1">
            VerifAI — Search. Verify. Discover.
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary mt-2 max-w-2xl leading-relaxed">
            Built to replace SEO-driven links with verified source provenance, transparent 0–100 trust scoring, and structured knowledge discovery.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="font-display text-base font-bold text-ink-primary">
            Trust Score Index
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Scores every indexed portal across Domain Reputation, Provenance Metadata, Peer Cross-Reference, and Human Curation.
          </p>
        </div>
        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-2.5">
          <Compass className="w-5 h-5 text-accent" />
          <h2 className="font-display text-base font-bold text-ink-primary">
            Guided Discovery
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Classifies broad queries like “Doctor” into focused knowledge paths and organizes portals into multi-step research journeys.
          </p>
        </div>
        <div className="rounded-2xl bg-surface-1 border border-hairline p-5 space-y-2.5">
          <MessageSquareText className="w-5 h-5 text-sky-400" />
          <h2 className="font-display text-base font-bold text-ink-primary">
            Research Assistant
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Helps students, researchers, and professionals refine broad questions into multi-source, jurisdiction-scoped queries.
          </p>
        </div>
      </div>

      <section className="rounded-2xl bg-surface-1 border border-hairline p-6 space-y-3.5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
          <Layers className="w-4 h-4 text-accent" />
          <span>Current Index Scope</span>
        </div>
        <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
          This workspace connects directly to the VerifAI Flask + SQLite engine indexing{" "}
          <strong className="text-ink-primary">{stats.sources} official portals</strong> across{" "}
          <strong className="text-ink-primary">{stats.countries} jurisdictions</strong> and{" "}
          <strong className="text-ink-primary">{stats.categories} categories</strong>.
        </p>
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3 text-sm text-ink-secondary">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-ink-primary">Directory Scope:</strong> VerifAI searches its curated directory of official portal homepages rather than crawling every page on the open web. Always inspect the destination domain before acting on sensitive regulatory or medical information.
          </span>
        </div>
      </section>
    </div>
  );
};
