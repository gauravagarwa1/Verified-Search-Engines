import type {
  ActivityResponse,
  AssistantResponse,
  BootstrapData,
  DiscoverResponse,
  SearchResponse,
  SourceDetailResponse,
  VerificationOverviewResponse,
} from "@/types";
import {
  buildAssistantGuidance,
  buildDiscoveryCollections,
  buildSourceDetail,
  buildVerificationOverview,
  classifyQueryIntent,
  enrichDocument,
  generateQuerySynthesis,
  semanticFallbackSearch,
  type RawDocument,
} from "./verifaiEngine";

let cachedCatalog: RawDocument[] | null = null;
let cachedCategories: string[] = ["All"];
let cachedCountries: string[] = ["All"];

function getCsrfToken(): string {
  return (
    document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || ""
  );
}

async function parseJson<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Session expired. Redirecting to login.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error || `Request failed (${res.status})`
    );
  }
  return data as T;
}

interface BackendSearchPayload {
  query: string;
  count: number;
  results: RawDocument[];
  categories: string[];
  countries: string[];
}

async function ensureCatalog(signal?: AbortSignal): Promise<RawDocument[]> {
  if (cachedCatalog) return cachedCatalog;
  const res = await fetch("/api/search?q=", { signal });
  const data = await parseJson<BackendSearchPayload>(res);
  cachedCatalog = data.results || [];
  cachedCategories = data.categories || ["All"];
  cachedCountries = data.countries || ["All"];
  return cachedCatalog;
}

export async function fetchBootstrap(): Promise<BootstrapData> {
  const el = document.getElementById("verifai-bootstrap");
  if (!el || !el.textContent) {
    throw new Error("Bootstrap metadata missing from page.");
  }
  const raw = JSON.parse(el.textContent) as Omit<BootstrapData, "stats"> & {
    stats: Omit<BootstrapData["stats"], "avg_trust"> & { avg_trust?: number };
  };
  const catalog = await ensureCatalog();
  const avgTrust = catalog.length
    ? Math.round(
        catalog
          .map((d) => enrichDocument(d, catalog).trust_score)
          .reduce((a, b) => a + b, 0) / catalog.length
      )
    : 0;
  return {
    ...raw,
    stats: {
      ...raw.stats,
      avg_trust: avgTrust,
    },
  };
}

export async function searchSources(
  params: { q: string; category: string; country: string; sort: string },
  signal?: AbortSignal
): Promise<SearchResponse> {
  const catalog = await ensureCatalog(signal);
  const backendSort = params.sort === "trust" ? "relevance" : params.sort;
  const qs = new URLSearchParams({
    q: params.q,
    category: params.category,
    country: params.country,
    sort: backendSort,
  });
  const res = await fetch(`/api/search?${qs.toString()}`, { signal });
  const data = await parseJson<BackendSearchPayload>(res);

  let results = (data.results || []).map((doc) =>
    enrichDocument(doc, catalog, params.q ? "direct" : "directory")
  );

  if (params.q && results.length === 0) {
    results = semanticFallbackSearch(
      params.q,
      catalog,
      params.category,
      params.country
    );
  }

  if (params.sort === "trust") {
    results = [...results].sort(
      (a, b) => b.trust_score - a.trust_score || b.score - a.score
    );
  }

  const classification = params.q
    ? classifyQueryIntent(params.q, results)
    : null;
  const synthesis = params.q ? generateQuerySynthesis(params.q, results) : null;

  return {
    query: data.query,
    count: results.length,
    results,
    categories: data.categories || cachedCategories,
    countries: data.countries || cachedCountries,
    classification,
    synthesis,
  };
}

interface BackendActivityPayload {
  saved: RawDocument[];
  history: string[];
}

export async function fetchActivity(): Promise<ActivityResponse> {
  const catalog = await ensureCatalog();
  const res = await fetch("/api/activity");
  const data = await parseJson<BackendActivityPayload>(res);
  return {
    saved: (data.saved || []).map((d) => enrichDocument(d, catalog, "directory")),
    history: data.history || [],
  };
}

export async function postActivity(
  action: "toggle_saved" | "record_search",
  payload: Record<string, string> = {}
): Promise<ActivityResponse> {
  const catalog = await ensureCatalog();
  const res = await fetch("/api/activity", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": getCsrfToken(),
    },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await parseJson<BackendActivityPayload>(res);
  return {
    saved: (data.saved || []).map((d) => enrichDocument(d, catalog, "directory")),
    history: data.history || [],
  };
}

export async function fetchDiscover(): Promise<DiscoverResponse> {
  const catalog = await ensureCatalog();
  return buildDiscoveryCollections(catalog, cachedCategories, cachedCountries);
}

export async function fetchVerificationOverview(): Promise<VerificationOverviewResponse> {
  const catalog = await ensureCatalog();
  return buildVerificationOverview(catalog);
}

export async function fetchSourceDetail(
  sourceId: string
): Promise<SourceDetailResponse> {
  const catalog = await ensureCatalog();
  const detail = buildSourceDetail(sourceId, catalog);
  if (!detail) throw new Error("Source not found.");
  return detail;
}

export async function fetchAssistantGuidance(payload: {
  query: string;
  category?: string;
  country?: string;
}): Promise<AssistantResponse> {
  const catalog = await ensureCatalog();
  const res = await searchSources({
    q: payload.query,
    category: payload.category || "All",
    country: payload.country || "All",
    sort: "relevance",
  });
  return buildAssistantGuidance(payload.query, catalog, res.results);
}
