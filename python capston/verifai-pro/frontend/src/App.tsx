import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Compass,
  ShieldCheck,
  Sparkles,
  Bookmark,
  History,
  Settings,
  Info,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Command,
  Globe2,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import {
  fetchActivity,
  fetchBootstrap,
  postActivity,
  searchSources,
} from "@/lib/api";
import type {
  BootstrapData,
  SearchResponse,
  SourceDocument,
  ThemeMode,
  ViewId,
} from "@/types";
import { BrandMark } from "@/components/BrandMark";
import { CommandPalette } from "@/components/CommandPalette";
import { SourceDetailSheet } from "@/components/SourceDetailSheet";
import { SearchView } from "@/views/SearchView";
import { DiscoverView } from "@/views/DiscoverView";
import { VerifyView } from "@/views/VerifyView";
import { AssistantView } from "@/views/AssistantView";
import { SavedView } from "@/views/SavedView";
import { HistoryView } from "@/views/HistoryView";
import { AboutView, SettingsView } from "@/views/SettingsAboutView";

const VALID_VIEWS: ViewId[] = [
  "search",
  "discover",
  "verify",
  "assistant",
  "saved",
  "history",
  "settings",
  "about",
];

function getInitialView(): ViewId {
  const hash = window.location.hash.replace("#", "") as ViewId;
  return VALID_VIEWS.includes(hash) ? hash : "search";
}

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem("verifai-theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

const VIEW_TITLES: Record<ViewId, string> = {
  search: "Source Search",
  discover: "Guided Discovery",
  verify: "Truth Verification Engine",
  assistant: "AI Prompt Assistant",
  saved: "Saved Research",
  history: "Search History",
  settings: "Profile & Settings",
  about: "About VerifAI",
};

const QUICK_REGIONS = ["India", "United States", "United Kingdom", "Canada", "Australia"];

export const App: React.FC = () => {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);

  const [view, setView] = useState<ViewId>(getInitialView);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectedSourceId, setInspectedSourceId] = useState<string | null>(null);

  // Search state
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [country, setCountry] = useState("All");
  const [sort, setSort] = useState("relevance");
  const [searchData, setSearchData] = useState<SearchResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Activity state
  const [saved, setSaved] = useState<SourceDocument[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);
  const searchSeqRef = useRef(0);

  const savedIds = useMemo(() => new Set(saved.map((s) => s.id)), [saved]);
  const csrfToken =
    document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("verifai-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const navigate = useCallback((nextView: ViewId) => {
    setView(nextView);
    setMobileNavOpen(false);
    if (window.location.hash !== `#${nextView}`) {
      window.history.replaceState(null, "", `#${nextView}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setView(getInitialView());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const executeSearch = useCallback(
    async (
      params: { q: string; category: string; country: string; sort: string },
      options: { recordHistory?: boolean } = {}
    ) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const seq = ++searchSeqRef.current;

      setSearchLoading(true);
      setSearchError(null);

      const cleanQ = params.q.trim();
      if (cleanQ && options.recordHistory) {
        postActivity("record_search", { query: cleanQ })
          .then((act) => {
            setSaved(act.saved);
            setHistory(act.history);
          })
          .catch(() => {
            // Non-blocking history recording error
          });
      }

      try {
        const res = await searchSources(
          {
            q: cleanQ,
            category: params.category,
            country: params.country,
            sort: params.sort,
          },
          controller.signal
        );
        if (seq !== searchSeqRef.current) return;
        setSearchData(res);
      } catch (err) {
        if ((err as Error).name === "AbortError" || seq !== searchSeqRef.current) return;
        setSearchError(
          err instanceof Error ? err.message : "Could not reach search service."
        );
      } finally {
        if (seq === searchSeqRef.current) setSearchLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    Promise.all([fetchBootstrap(), fetchActivity()])
      .then(([boot, act]) => {
        setBootstrap(boot);
        setSaved(act.saved);
        setHistory(act.history);
      })
      .catch((err: Error) => setBootError(err.message));

    executeSearch({ q: "", category: "All", country: "All", sort: "relevance" });
  }, [executeSearch]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleQueryChange = (nextQ: string) => {
    setQuery(nextQ);
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      executeSearch({ q: nextQ, category, country, sort }, { recordHistory: false });
    }, 180);
  };

  const handleSubmitSearch = (
    nextQ = query,
    nextCat = category,
    nextCountry = country
  ) => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    setQuery(nextQ);
    setCategory(nextCat);
    setCountry(nextCountry);
    navigate("search");
    executeSearch(
      { q: nextQ, category: nextCat, country: nextCountry, sort },
      { recordHistory: Boolean(nextQ.trim()) }
    );
  };

  const handleFilterChange = (next: {
    category?: string;
    country?: string;
    sort?: string;
  }) => {
    const nextCat = next.category ?? category;
    const nextCountry = next.country ?? country;
    const nextSort = next.sort ?? sort;
    setCategory(nextCat);
    setCountry(nextCountry);
    setSort(nextSort);
    executeSearch(
      { q: query, category: nextCat, country: nextCountry, sort: nextSort },
      { recordHistory: false }
    );
  };

  const handleResetAll = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    setQuery("");
    setCategory("All");
    setCountry("All");
    setSort("relevance");
    executeSearch({ q: "", category: "All", country: "All", sort: "relevance" });
  };

  const handleToggleSave = async (sourceId: string) => {
    try {
      const act = await postActivity("toggle_saved", { source_id: sourceId });
      setSaved(act.saved);
      setHistory(act.history);
      const nowSaved = act.saved.some((s) => s.id === sourceId);
      showToast(nowSaved ? "Source saved to your vault." : "Removed from saved sources.");
    } catch {
      showToast("Could not update saved source.");
    }
  };

  if (bootError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-canvas text-ink-primary">
        <div className="max-w-md rounded-2xl bg-surface-1 border border-hairline p-6 space-y-3 text-center">
          <h1 className="font-display text-lg font-bold">Could not load VerifAI workspace</h1>
          <p className="text-xs text-ink-secondary">{bootError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  if (!bootstrap) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-ink-secondary gap-2.5 text-sm">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        <span>Initializing VerifAI Knowledge Engine…</span>
      </div>
    );
  }

  const navPrimary: { id: ViewId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "search", label: "Search", icon: <Search className="w-4 h-4" /> },
    { id: "discover", label: "Discover", icon: <Compass className="w-4 h-4" /> },
    { id: "verify", label: "Verification Engine", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "assistant", label: "Prompt Assistant", icon: <Sparkles className="w-4 h-4" /> },
  ];

  const navLibrary: { id: ViewId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "saved", label: "Saved Sources", icon: <Bookmark className="w-4 h-4" />, badge: saved.length },
    { id: "history", label: "Search History", icon: <History className="w-4 h-4" />, badge: history.length },
    { id: "settings", label: "Profile & Settings", icon: <Settings className="w-4 h-4" /> },
    { id: "about", label: "About VerifAI", icon: <Info className="w-4 h-4" /> },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 px-2 pb-5">
        <button
          type="button"
          onClick={() => navigate("search")}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <BrandMark size={34} className="text-ink-primary shrink-0" />
          {(!sidebarCollapsed || isMobile) && (
            <div className="min-w-0">
              <div className="font-display text-lg font-extrabold tracking-tight leading-none text-ink-primary">
                Verif<span className="text-accent">AI</span>
              </div>
              <div className="font-mono text-[9px] uppercase tracking-widest text-ink-muted mt-1">
                Truth Engine
              </div>
            </div>
          )}
        </button>
        {!isMobile && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-2 transition-colors"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="space-y-5 flex-1 overflow-y-auto px-1">
        <div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Engine
            </div>
          )}
          <nav className="space-y-0.5" aria-label="Primary navigation">
            {navPrimary.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-accent-soft text-accent border border-accent/25"
                      : "text-ink-secondary hover:text-ink-primary hover:bg-surface-2 border border-transparent"
                  } ${sidebarCollapsed && !isMobile ? "justify-center" : ""}`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {(!sidebarCollapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {(!sidebarCollapsed || isMobile) && (
            <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Workspace
            </div>
          )}
          <nav className="space-y-0.5" aria-label="Workspace navigation">
            {navLibrary.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-accent-soft text-accent border border-accent/25"
                      : "text-ink-secondary hover:text-ink-primary hover:bg-surface-2 border border-transparent"
                  } ${sidebarCollapsed && !isMobile ? "justify-center" : ""}`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {(!sidebarCollapsed || isMobile) && (
                    <>
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface-2 border border-hairline text-ink-secondary tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {(!sidebarCollapsed || isMobile) && (
          <div>
            <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              Jurisdictions
            </div>
            <div className="space-y-0.5">
              {QUICK_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => handleSubmitSearch("", "All", region)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    view === "search" && country === region
                      ? "bg-surface-2 text-ink-primary font-medium"
                      : "text-ink-secondary hover:text-ink-primary hover:bg-surface-2"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Globe2 className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                    <span className="truncate">{region}</span>
                  </span>
                  {region === "India" && (
                    <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                      {bootstrap.stats.india_sources}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {(!sidebarCollapsed || isMobile) && (
        <div className="mt-4 rounded-xl bg-surface-2/70 border border-hairline p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-primary">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Source-First Index</span>
          </div>
          <p className="text-[11px] text-ink-muted leading-relaxed">
            Curated official directory. Verify domain & claims directly on destination portals.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink-primary horizon-grid flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-surface-1/90 backdrop-blur border-r border-hairline py-4 px-2.5 transition-all duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-[244px]"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[260px] h-full bg-surface-1 border-r border-hairline py-4 px-3">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-canvas/85 backdrop-blur-md border-b border-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-1.5 rounded-lg bg-surface-1 border border-hairline text-ink-secondary"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-ink-muted truncate">
              <span className="hidden sm:inline font-mono">Workspace</span>
              <span className="hidden sm:inline">/</span>
              <strong className="font-display font-semibold text-ink-primary truncate">
                {VIEW_TITLES[view]}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline text-xs text-ink-muted hover:text-ink-primary transition-colors"
            >
              <Command className="w-3 h-3" />
              <span>Quick jump</span>
              <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-surface-2 border border-hairline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "Editorial Light" : "Obsidian Dark"} mode`}
              className="p-2 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline text-ink-secondary hover:text-ink-primary transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navigate("settings")}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline text-xs text-ink-primary transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="max-w-[120px] truncate font-medium">
                {bootstrap.user.name}
              </span>
            </button>

            <form action="/logout" method="post" className="m-0">
              <input type="hidden" name="csrf_token" value={csrfToken} />
              <button
                type="submit"
                title="Log out"
                aria-label="Log out"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-1 hover:bg-surface-2 border border-hairline text-xs text-ink-secondary hover:text-ink-primary transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Log out</span>
              </button>
            </form>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-5">
          {view === "search" && (
            <SearchView
              query={query}
              category={category}
              country={country}
              sort={sort}
              categories={searchData?.categories || bootstrap.categories}
              countries={searchData?.countries || bootstrap.countries}
              featured={bootstrap.featured}
              stats={bootstrap.stats}
              searchData={searchData}
              loading={searchLoading}
              error={searchError}
              savedIds={savedIds}
              history={history}
              onQueryChange={handleQueryChange}
              onSubmitSearch={handleSubmitSearch}
              onFilterChange={handleFilterChange}
              onResetAll={handleResetAll}
              onToggleSave={handleToggleSave}
              onInspectSource={setInspectedSourceId}
              onNavigate={navigate}
            />
          )}

          {view === "discover" && (
            <DiscoverView
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onInspectSource={setInspectedSourceId}
              onRunSearch={(q, cat, ctry) => handleSubmitSearch(q, cat || "All", ctry || "All")}
            />
          )}

          {view === "verify" && (
            <VerifyView onInspectSource={setInspectedSourceId} />
          )}

          {view === "assistant" && (
            <AssistantView
              initialQuery={query}
              onRunSearch={(q, cat, ctry) => handleSubmitSearch(q, cat || "All", ctry || "All")}
              onInspectSource={setInspectedSourceId}
            />
          )}

          {view === "saved" && (
            <SavedView
              saved={saved}
              onToggleSave={handleToggleSave}
              onInspectSource={setInspectedSourceId}
              onNavigate={navigate}
            />
          )}

          {view === "history" && (
            <HistoryView
              history={history}
              onRerun={(q) => handleSubmitSearch(q, "All", "All")}
              onNavigate={navigate}
            />
          )}

          {view === "settings" && (
            <SettingsView
              user={bootstrap.user}
              theme={theme}
              savedCount={saved.length}
              historyCount={history.length}
              onThemeChange={setTheme}
            />
          )}

          {view === "about" && <AboutView stats={bootstrap.stats} />}
        </main>

        {/* Minimal Footer */}
        <footer className="w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
          <span>VERIFAI · SEARCH. VERIFY. DISCOVER.</span>
          <span>
            {bootstrap.stats.sources} curated portals · {bootstrap.stats.countries} jurisdictions · Flask + React
          </span>
        </footer>
      </div>

      {/* Global Overlays */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onRunSearch={(q) => handleSubmitSearch(q, "All", "All")}
        recentHistory={history}
      />

      <SourceDetailSheet
        sourceId={inspectedSourceId}
        savedIds={savedIds}
        onClose={() => setInspectedSourceId(null)}
        onToggleSave={handleToggleSave}
        onSelectSource={setInspectedSourceId}
        onRunSearch={(q, cat, ctry) => handleSubmitSearch(q, cat || "All", ctry || "All")}
      />

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-surface-2 border border-strong text-xs font-medium text-ink-primary shadow-xl"
        >
          {notice}
        </div>
      )}
    </div>
  );
};
