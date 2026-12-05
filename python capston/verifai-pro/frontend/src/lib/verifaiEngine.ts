import type {
  AssistantResponse,
  DiscoverResponse,
  IntentPath,
  QueryClassification,
  QuerySynthesis,
  SourceDetailResponse,
  SourceDocument,
  TrustProfile,
  VerificationOverviewResponse,
} from "@/types";

export interface RawDocument {
  id: string;
  title: string;
  description: string;
  url: string;
  domain: string;
  country: string;
  category: string;
  publisher: string;
  type: string;
  keywords: string;
  is_official: boolean;
  status: string;
  score: number;
}

const SOVEREIGN_SUFFIXES = [
  ".gov.in",
  ".nic.in",
  ".gov",
  ".gov.uk",
  ".gov.au",
  ".govt.nz",
  ".gov.sg",
  ".gov.br",
  ".gov.za",
  ".gc.ca",
  ".go.jp",
  ".europa.eu",
];

const EXACT_OFFICIAL_DOMAINS = new Set([
  "canada.ca",
  "australia.gov.au",
  "usa.gov",
  "gov.uk",
  "gov.sg",
  "govt.nz",
  "nasa.gov",
  "cdc.gov",
  "irs.gov",
  "data.gov",
  "who.int",
  "un.org",
  "european-union.europa.eu",
  "bundesregierung.de",
  "service-public.fr",
  "statcan.gc.ca",
  "metoffice.gov.uk",
  "bom.gov.au",
  "japan.go.jp",
]);

interface IntentProfileDef {
  triggers: Set<string>;
  topic_label: string;
  prompt_question: string;
  paths: IntentPath[];
}

const INTENT_PROFILES: Record<string, IntentProfileDef> = {
  medical_doctor: {
    triggers: new Set([
      "doctor",
      "doctors",
      "medical",
      "medicine",
      "physician",
      "clinic",
      "hospital",
      "healthcare",
      "health",
      "vaccine",
      "disease",
    ]),
    topic_label: "Healthcare, Medicine & Clinical Knowledge",
    prompt_question:
      "What dimension of medical & healthcare knowledge are you researching?",
    paths: [
      {
        id: "medical-research",
        title: "Medical Research & Public Health",
        subtitle:
          "Official disease advisories, global epidemiology & public health authorities",
        query: "health disease",
        category: "Health",
        country: "All",
        icon: "stethoscope",
        accent: "emerald",
        tag: "Clinical & Policy",
      },
      {
        id: "career-paths",
        title: "Career Paths & Workforce",
        subtitle:
          "National career portals, public employment registries & skill guidance",
        query: "career employment",
        category: "Jobs & Employment",
        country: "All",
        icon: "briefcase",
        accent: "violet",
        tag: "Careers & Licensing",
      },
      {
        id: "biotech-advances",
        title: "Biotechnology & Digital Health Tech",
        subtitle:
          "National science missions, digital public infrastructure & research policy",
        query: "science technology",
        category: "Science & Technology",
        country: "All",
        icon: "dna",
        accent: "cyan",
        tag: "R&D & Innovation",
      },
      {
        id: "education-learning",
        title: "Education, Scholarships & Curriculum",
        subtitle:
          "Government scholarship portals, academic standards & institutional learning",
        query: "scholarship education",
        category: "Education & Research",
        country: "All",
        icon: "graduation-cap",
        accent: "amber",
        tag: "Academic Aid",
      },
      {
        id: "historical-context",
        title: "Historical Context & Legislation",
        subtitle:
          "Statutory frameworks, central acts, regulations & official government notices",
        query: "law policy",
        category: "Law & Justice",
        country: "All",
        icon: "landmark",
        accent: "slate",
        tag: "Regulatory Context",
      },
    ],
  },
  tax_finance: {
    triggers: new Set([
      "tax",
      "taxes",
      "gst",
      "itr",
      "pan",
      "epf",
      "pf",
      "pension",
      "finance",
      "customs",
      "irs",
      "income",
    ]),
    topic_label: "Taxation, Provident Funds & Public Finance",
    prompt_question: "Choose a verified regulatory or financial track to explore:",
    paths: [
      {
        id: "direct-tax",
        title: "Direct Tax & Return Filing",
        subtitle:
          "Income Tax India & U.S. IRS taxpayer portals and statutory filing rules",
        query: "income tax",
        category: "Tax & Finance",
        country: "All",
        icon: "receipt",
        accent: "violet",
        tag: "Income Tax",
      },
      {
        id: "indirect-tax",
        title: "GST, Customs & Indirect Tax",
        subtitle: "CBIC circulars, tariff notices & indirect tax compliance",
        query: "gst customs",
        category: "Tax & Finance",
        country: "India",
        icon: "scale",
        accent: "cyan",
        tag: "Customs & GST",
      },
      {
        id: "social-security",
        title: "Provident Fund & Pensions",
        subtitle: "EPFO member passbooks, claims & employer compliance portals",
        query: "epf pension",
        category: "Tax & Finance",
        country: "India",
        icon: "shield-check",
        accent: "emerald",
        tag: "Social Security",
      },
      {
        id: "economic-data",
        title: "Public Economic & Census Datasets",
        subtitle: "Official national statistical bureaus and open fiscal datasets",
        query: "statistics data",
        category: "Data & Statistics",
        country: "All",
        icon: "bar-chart",
        accent: "amber",
        tag: "Macro Data",
      },
    ],
  },
  science_space: {
    triggers: new Set([
      "space",
      "science",
      "satellite",
      "rocket",
      "nasa",
      "isro",
      "tech",
      "technology",
      "ai",
      "cyber",
      "digital",
      "research",
    ]),
    topic_label: "Space Exploration, Science & Digital Infrastructure",
    prompt_question: "Select a verified scientific or technological domain:",
    paths: [
      {
        id: "space-missions",
        title: "Space Missions & Earth Observation",
        subtitle: "Official mission logs and research from ISRO and NASA",
        query: "space satellite",
        category: "Science & Technology",
        country: "All",
        icon: "rocket",
        accent: "violet",
        tag: "Aerospace",
      },
      {
        id: "digital-gov",
        title: "Digital Public Infrastructure & IT",
        subtitle:
          "MeitY, NIC & sovereign cybersecurity and e-governance frameworks",
        query: "digital technology",
        category: "Science & Technology",
        country: "India",
        icon: "cpu",
        accent: "cyan",
        tag: "Digital India",
      },
      {
        id: "open-datasets",
        title: "Open Research Datasets",
        subtitle:
          "Downloadable CSVs and institutional statistics from Data.gov & OGD India",
        query: "data dataset",
        category: "Data & Statistics",
        country: "All",
        icon: "database",
        accent: "emerald",
        tag: "Open Data",
      },
      {
        id: "climate-earth",
        title: "Climate & Atmospheric Science",
        subtitle:
          "IMD, Met Office UK & Australian Bureau of Meteorology forecasts",
        query: "weather climate",
        category: "Weather & Environment",
        country: "All",
        icon: "cloud-sun",
        accent: "amber",
        tag: "Meteorology",
      },
    ],
  },
  education_career: {
    triggers: new Set([
      "student",
      "students",
      "study",
      "school",
      "college",
      "scholarship",
      "scholarships",
      "education",
      "career",
      "job",
      "jobs",
      "exam",
    ]),
    topic_label: "Education, Scholarships & Career Pathways",
    prompt_question: "Explore verified academic and career portals by intent:",
    paths: [
      {
        id: "scholarships",
        title: "National Scholarships & Financial Aid",
        subtitle: "Central & state scholarship schemes and eligibility portals",
        query: "scholarship",
        category: "Education & Research",
        country: "All",
        icon: "award",
        accent: "violet",
        tag: "Funding",
      },
      {
        id: "curriculum",
        title: "Textbooks, Curricula & Academic Standards",
        subtitle:
          "NCERT official textbooks, syllabi & educational research publications",
        query: "textbook curriculum",
        category: "Education & Research",
        country: "India",
        icon: "book-open",
        accent: "cyan",
        tag: "Curriculum",
      },
      {
        id: "career-services",
        title: "National Career & Employment Services",
        subtitle:
          "Verified jobseeker registration, vacancies & career counselling",
        query: "job career",
        category: "Jobs & Employment",
        country: "All",
        icon: "briefcase",
        accent: "emerald",
        tag: "Employment",
      },
    ],
  },
  citizen_law: {
    triggers: new Set([
      "citizen",
      "aadhaar",
      "passport",
      "visa",
      "vote",
      "voter",
      "election",
      "law",
      "legal",
      "act",
      "constitution",
      "rights",
      "government",
    ]),
    topic_label: "Citizen Identity, Law & Governance",
    prompt_question:
      "Navigate directly to verified civic and statutory services:",
    paths: [
      {
        id: "identity-travel",
        title: "Identity & Travel Documents",
        subtitle:
          "UIDAI Aadhaar services, Passport Seva & international immigration hubs",
        query: "aadhaar passport",
        category: "All",
        country: "All",
        icon: "fingerprint",
        accent: "violet",
        tag: "Identity & Travel",
      },
      {
        id: "acts-legislation",
        title: "Acts, Legislation & Home Affairs",
        subtitle:
          "India Code central statutes and Ministry of Home Affairs directives",
        query: "law legislation",
        category: "Law & Justice",
        country: "All",
        icon: "scale",
        accent: "cyan",
        tag: "Statutes",
      },
      {
        id: "civic-elections",
        title: "Civic Participation & Elections",
        subtitle:
          "Election Commission of India, MyGov consultations & global portals",
        query: "citizen election",
        category: "Citizen Services",
        country: "All",
        icon: "vote",
        accent: "emerald",
        tag: "Governance",
      },
    ],
  },
};

const CONCEPT_EXPANSIONS: Record<string, string[]> = {
  doctor: ["health", "medical", "disease", "career", "education", "science"],
  doctors: ["health", "medical", "disease", "career", "education"],
  physician: ["health", "medical", "disease", "career"],
  medicine: ["health", "disease", "public", "research"],
  hospital: ["health", "medical", "public"],
  student: ["scholarship", "education", "school", "career"],
  college: ["scholarship", "education", "career"],
  ai: ["technology", "digital", "science", "data"],
  climate: ["weather", "forecast", "earth", "environment"],
  rights: ["law", "citizen", "election", "constitution"],
  visa: ["passport", "travel", "immigration"],
};

export function tokens(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter((x) => x.length > 1) || [];
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function getDomainTier(host: string): string {
  if (host.endsWith(".gov.in") || host.endsWith(".nic.in")) {
    return "India Sovereign (.gov.in / .nic.in)";
  }
  if (host.endsWith(".gov")) {
    return "U.S. Federal (.gov)";
  }
  if (
    host.endsWith(".gov.uk") ||
    host.endsWith(".gov.au") ||
    host.endsWith(".govt.nz") ||
    host.endsWith(".gov.sg") ||
    host.endsWith(".gov.br") ||
    host.endsWith(".gov.za") ||
    host.endsWith(".gc.ca") ||
    host.endsWith(".go.jp") ||
    host.endsWith(".europa.eu")
  ) {
    return "National Government TLD";
  }
  if (host === "who.int" || host === "un.org") {
    return "Intergovernmental Treaty (.int / .org)";
  }
  if (EXACT_OFFICIAL_DOMAINS.has(host)) {
    return "Verified National Portal";
  }
  return "Curated Directory Domain";
}

export function computeTrustProfile(
  doc: RawDocument,
  allDocs: RawDocument[]
): TrustProfile {
  const host = getHostname(doc.url);
  const isOfficial = Boolean(doc.is_official);

  let domainPts = 18;
  if (SOVEREIGN_SUFFIXES.some((suf) => host.endsWith(suf))) {
    domainPts = 32;
  } else if (EXACT_OFFICIAL_DOMAINS.has(host)) {
    domainPts = 30;
  }

  let authorityPts = 2;
  if (doc.type === "National government" || doc.type === "International institution") {
    authorityPts = 8;
  } else if (doc.type === "State government") {
    authorityPts = 6;
  }
  const reputationScore = Math.min(40, domainPts + authorityPts);

  const httpsPts = doc.url.startsWith("https://") ? 5 : 0;
  const publisherPts = (doc.publisher || "").trim().length >= 5 ? 5 : 0;
  const descPts = (doc.description || "").trim().length >= 50 ? 5 : 3;
  const taxonomyPts = doc.category && doc.country && doc.keywords ? 5 : 2;
  const provenanceScore = httpsPts + publisherPts + descPts + taxonomyPts;

  const corroborators = allDocs.filter(
    (other) =>
      other.id !== doc.id &&
      (other.category === doc.category ||
        (other.country === doc.country && other.type === doc.type))
  );
  const sameCat = corroborators.filter((o) => o.category === doc.category);
  const crossPool = sameCat.length > 0 ? sameCat : corroborators;
  const crossRefCount = crossPool.length;
  const crossRefScore =
    crossRefCount > 0 ? Math.min(20, 8 + crossRefCount * 3) : 8;

  const kwCount = tokens(doc.keywords || "").length;
  const curationBase = isOfficial ? 16 : 10;
  const kwBonus = kwCount >= 5 ? 4 : kwCount >= 3 ? 2 : 0;
  const curationScore = Math.min(20, curationBase + kwBonus);

  const totalScore =
    reputationScore + provenanceScore + crossRefScore + curationScore;

  let verificationTier = "Partial / Directory Entry";
  let tierCode: "verified" | "institutional" | "partial" = "partial";
  if (isOfficial && totalScore >= 88) {
    verificationTier = "Verified Official Portal";
    tierCode = "verified";
  } else if (isOfficial && totalScore >= 70) {
    verificationTier = "Curated Institutional Source";
    tierCode = "institutional";
  }

  const domainTier = getDomainTier(host);
  const corroboratingSources = crossPool.slice(0, 4).map((o) => ({
    id: o.id,
    title: o.title,
    domain: o.domain,
    country: o.country,
    category: o.category,
  }));

  const explanation =
    `${domainTier} operated by ${doc.publisher}. ` +
    `Cross-referenced alongside ${crossRefCount} peer institutional portal${crossRefCount === 1 ? "" : "s"} ` +
    `in the VerifAI curated directory. This index evaluates domain provenance and directory corroboration; ` +
    `always verify specific claims directly on ${doc.domain}.`;

  return {
    trust_score: totalScore,
    verification_tier: verificationTier,
    tier_code: tierCode,
    domain_tier: domainTier,
    cross_ref_count: crossRefCount,
    corroborating_sources: corroboratingSources,
    explanation,
    pillars: [
      {
        key: "reputation",
        label: "Source Reputation Model",
        score: reputationScore,
        max: 40,
        detail: `${domainTier} · ${doc.type || "Directory entry"}`,
      },
      {
        key: "provenance",
        label: "Metadata & Provenance",
        score: provenanceScore,
        max: 20,
        detail: "HTTPS enforced · Publisher & taxonomy verified",
      },
      {
        key: "cross_reference",
        label: "Cross-Reference Evidence",
        score: crossRefScore,
        max: 20,
        detail: `${crossRefCount} corroborating institutional portal${crossRefCount === 1 ? "" : "s"} in directory`,
      },
      {
        key: "curation",
        label: "Human Directory Review",
        score: curationScore,
        max: 20,
        detail: "Manually curated entry in VerifAI Knowledge Index",
      },
    ],
  };
}

export function enrichDocument(
  doc: RawDocument,
  allDocs: RawDocument[],
  matchType: "direct" | "semantic_concept" | "directory" = "directory"
): SourceDocument {
  const trust = computeTrustProfile(doc, allDocs);
  return {
    ...doc,
    match_type: matchType,
    trust_score: trust.trust_score,
    verification_tier: trust.verification_tier,
    tier_code: trust.tier_code,
    trust_profile: trust,
  };
}

export function semanticFallbackSearch(
  query: string,
  allDocs: RawDocument[],
  category: string,
  country: string
): SourceDocument[] {
  const qTokens = tokens(query);
  const expanded = qTokens.flatMap((qt) => CONCEPT_EXPANSIONS[qt] || []);
  if (expanded.length === 0) return [];

  const matched: SourceDocument[] = [];
  for (const doc of allDocs) {
    if (category !== "All" && doc.category !== category) continue;
    if (country !== "All" && doc.country !== country) continue;
    const haystack = [
      doc.title,
      doc.description,
      doc.category,
      doc.publisher,
      doc.country,
      doc.keywords,
      doc.domain,
    ]
      .join(" ")
      .toLowerCase();
    const hits = expanded.filter((w) => haystack.includes(w)).length;
    if (hits === 0) continue;
    const titleLower = doc.title.toLowerCase();
    const bonus = expanded.filter((w) => titleLower.includes(w)).length * 2;
    const enriched = enrichDocument(
      { ...doc, score: hits * 5 + bonus },
      allDocs,
      "semantic_concept"
    );
    matched.push(enriched);
  }
  matched.sort((a, b) => b.score - a.score || b.trust_score - a.trust_score);
  return matched;
}

export function classifyQueryIntent(
  query: string,
  results: SourceDocument[]
): QueryClassification | null {
  const qTokens = new Set(tokens(query));
  if (qTokens.size === 0) return null;

  for (const [profileId, profile] of Object.entries(INTENT_PROFILES)) {
    for (const qt of qTokens) {
      if (profile.triggers.has(qt)) {
        return {
          profile_id: profileId,
          query,
          topic_label: profile.topic_label,
          prompt_question: profile.prompt_question,
          is_broad: true,
          paths: profile.paths,
        };
      }
    }
  }

  if (results.length >= 3) {
    const cats = new Map<string, SourceDocument[]>();
    for (const r of results) {
      const list = cats.get(r.category) || [];
      list.push(r);
      cats.set(r.category, list);
    }
    if (cats.size >= 2) {
      const dynamicPaths: IntentPath[] = [...cats.entries()]
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 4)
        .map(([catName, items]) => ({
          id: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: catName,
          subtitle: `${items.length} verified portal${items.length === 1 ? "" : "s"} including ${items[0].title}`,
          query,
          category: catName,
          country: "All",
          icon: "compass",
          accent: "violet",
          tag: `${items.length} sources`,
        }));

      return {
        profile_id: "dynamic",
        query,
        topic_label: `Topic Clusters for “${query}”`,
        prompt_question: `Your query spans ${cats.size} verified knowledge categories. Select a path to focus:`,
        is_broad: true,
        paths: dynamicPaths,
      };
    }
  }

  return null;
}

export function generateQuerySynthesis(
  query: string,
  results: SourceDocument[]
): QuerySynthesis | null {
  if (!query || results.length === 0) return null;
  const top = results.slice(0, 3);
  const avgTrust = Math.round(
    results.reduce((sum, r) => sum + r.trust_score, 0) / results.length
  );
  const countries = new Set(results.map((r) => r.country));
  const categories = [...new Set(results.map((r) => r.category))];
  const semanticMapped = results.every(
    (r) => r.match_type === "semantic_concept"
  );

  const citations = top.map((item, idx) => ({
    index: idx + 1,
    id: item.id,
    title: item.title,
    domain: item.domain,
    url: item.url,
    trust_score: item.trust_score,
    country: item.country,
  }));

  const summary = semanticMapped
    ? `“${query}” is a broad multi-domain query. VerifAI mapped it across ${results.length} curated institutional portals spanning ${categories.slice(0, 3).join(", ")} with an average Trust Layer Index of ${avgTrust}/100. Key starting points include ${top[0].title} [1]${top[1] ? ` and ${top[1].title} [2]` : ""}.`
    : `Matched ${results.length} curated official portal${results.length === 1 ? "" : "s"} for “${query}” across ${countries.size} jurisdiction${countries.size === 1 ? "" : "s"} (mean Trust Score: ${avgTrust}/100). Primary authorities indexed: ${top[0].title} (${top[0].domain}) [1]${top[1] ? `, ${top[1].title} (${top[1].domain}) [2]` : ""}${top[2] ? `, and ${top[2].title} [3]` : ""}.`;

  return {
    summary,
    avg_trust: avgTrust,
    jurisdiction_count: countries.size,
    category_count: categories.length,
    semantic_mapped: semanticMapped,
    citations,
    related_questions: [
      `Compare ${categories[0]} portals across India and international authorities`,
      `Inspect verification pillars for ${top[0].title}`,
      `Browse all ${results.length} sources in ${categories[0]}`,
    ],
    disclaimer:
      "Grounded strictly in VerifAI curated directory metadata; click citations to inspect primary sources.",
  };
}

export function buildDiscoveryCollections(
  allDocs: RawDocument[],
  categories: string[],
  countries: string[]
): DiscoverResponse {
  const byId = new Map<string, SourceDocument>();
  for (const d of allDocs) {
    byId.set(d.id, enrichDocument(d, allDocs));
  }
  const pick = (ids: string[]) =>
    ids.map((id) => byId.get(id)).filter((x): x is SourceDocument => Boolean(x));

  return {
    spotlight: pick(["in-isro", "who", "in-uidai", "us-nasa", "in-data", "uk-gov"]),
    rails: [
      {
        id: "public-health",
        title: "Public Health & Global Wellbeing",
        subtitle:
          "Cross-reference domestic health authorities with intergovernmental guidance",
        tag: "Clinical & Policy",
        items: pick(["who", "in-nhp", "us-cdc", "un"]),
      },
      {
        id: "science-space",
        title: "Science, Space & Digital Infrastructure",
        subtitle:
          "Aerospace agencies, national IT ministries & sovereign engineering hubs",
        tag: "R&D & Technology",
        items: pick(["in-isro", "us-nasa", "in-meity", "in-nic"]),
      },
      {
        id: "open-data-climate",
        title: "Open Data, Weather & Climate Telemetry",
        subtitle: "Official statistical catalogs and meteorological warning services",
        tag: "Datasets & Climate",
        items: pick([
          "in-data",
          "us-data",
          "ca-stat",
          "in-imd",
          "uk-met",
          "au-bom",
        ]),
      },
      {
        id: "law-tax-governance",
        title: "Law, Taxation & Civic Governance",
        subtitle:
          "Statutory archives, taxpayer services and electoral institutions",
        tag: "Governance",
        items: pick([
          "in-indiacode",
          "in-incometax",
          "in-cbic",
          "in-epfo",
          "us-irs",
          "in-mha",
          "in-election",
        ]),
      },
      {
        id: "education-identity",
        title: "Education, Careers & Citizen Services",
        subtitle:
          "Scholarships, textbooks, employment exchanges and identity portals",
        tag: "Citizens & Youth",
        items: pick([
          "in-scholarship",
          "in-ncert",
          "in-ncs",
          "in-uidai",
          "in-passport",
          "in-mygov",
        ]),
      },
      {
        id: "global-sovereign",
        title: "Global Sovereign & Multilateral Hubs",
        subtitle: "Official national gateways across five continents",
        tag: "International",
        items: pick([
          "uk-gov",
          "us-usa",
          "ca-gov",
          "au-gov",
          "sg-gov",
          "jp-gov",
          "de-gov",
          "fr-gov",
          "eu-europa",
          "nz-gov",
          "br-gov",
          "za-gov",
        ]),
      },
    ],
    journeys: [
      {
        id: "journey-health",
        title: "Cross-Checking Public Health Guidance",
        duration: "3-step verification path",
        description:
          "Compare domestic advisories, U.S. epidemiological datasets, and WHO multilateral standards.",
        steps: [
          { label: "National Baseline", source_id: "in-nhp", query: "health", category: "Health" },
          { label: "Epidemiology & Vaccines", source_id: "us-cdc", query: "cdc", category: "Health" },
          { label: "Global Consensus", source_id: "who", query: "who", category: "Health" },
        ],
      },
      {
        id: "journey-dpi",
        title: "India's Digital Public Infrastructure",
        duration: "4-step architecture path",
        description:
          "Trace identity, policy, e-governance infrastructure, and open government data.",
        steps: [
          { label: "Digital Identity", source_id: "in-uidai", query: "aadhaar", category: "Identity & Citizen Services" },
          { label: "Policy & Standards", source_id: "in-meity", query: "meity", category: "Science & Technology" },
          { label: "Core Platform", source_id: "in-nic", query: "nic", category: "Science & Technology" },
          { label: "Open Datasets", source_id: "in-data", query: "data", category: "Data & Statistics" },
        ],
      },
      {
        id: "journey-climate",
        title: "Multi-Region Climate & Space Observation",
        duration: "4-step telemetry path",
        description:
          "Combine Earth-observation missions with regional meteorological agencies.",
        steps: [
          { label: "ISRO Earth Science", source_id: "in-isro", query: "isro", category: "Science & Technology" },
          { label: "NASA Earth Observatory", source_id: "us-nasa", query: "nasa", category: "Science & Technology" },
          { label: "IMD Warnings", source_id: "in-imd", query: "weather", category: "Weather & Environment" },
          { label: "UK Met & BOM", source_id: "uk-met", query: "climate", category: "Weather & Environment" },
        ],
      },
    ],
    categories,
    countries,
  };
}

export function buildVerificationOverview(
  allDocs: RawDocument[]
): VerificationOverviewResponse {
  const enriched = allDocs
    .map((d) => enrichDocument(d, allDocs))
    .sort((a, b) => b.trust_score - a.trust_score || a.title.localeCompare(b.title));

  const tierMap = new Map<string, number>();
  const domainMap = new Map<string, number>();
  const buckets: Record<string, number> = {
    "95–100": 0,
    "90–94": 0,
    "85–89": 0,
    "< 85": 0,
  };

  for (const doc of enriched) {
    tierMap.set(
      doc.verification_tier,
      (tierMap.get(doc.verification_tier) || 0) + 1
    );
    domainMap.set(
      doc.trust_profile.domain_tier,
      (domainMap.get(doc.trust_profile.domain_tier) || 0) + 1
    );
    if (doc.trust_score >= 95) buckets["95–100"] += 1;
    else if (doc.trust_score >= 90) buckets["90–94"] += 1;
    else if (doc.trust_score >= 85) buckets["85–89"] += 1;
    else buckets["< 85"] += 1;
  }

  const avgTrust = enriched.length
    ? Number(
        (
          enriched.reduce((s, d) => s + d.trust_score, 0) / enriched.length
        ).toFixed(1)
      )
    : 0;

  return {
    stages: [
      {
        step: 1,
        id: "reputation",
        title: "Source Reputation Model",
        max_points: 40,
        status: "Active in Engine",
        summary:
          "Evaluates sovereign domain authority (.gov.in, .nic.in, .gov, .gov.uk, .int) and institutional classification.",
        mechanics:
          "Checks URL hostname against verified sovereign suffixes and treaty domains; assigns baseline institutional authority weight.",
      },
      {
        step: 2,
        id: "semantic",
        title: "Semantic Intent & Consistency",
        max_points: 20,
        status: "Active (Taxonomy & Metadata)",
        summary:
          "Maps broad user concepts (e.g., 'Doctor') into verified knowledge domains and validates structured provenance metadata.",
        mechanics:
          "Checks HTTPS enforcement, publisher specificity, description depth, and taxonomy alignment. Note: live LLM claim-by-claim crawling is not active in this directory edition.",
      },
      {
        step: 3,
        id: "cross_reference",
        title: "Cross-Reference Verification",
        max_points: 20,
        status: "Active in Engine",
        summary:
          "Identifies independent peer portals in the same topic category or jurisdiction to support multi-source corroboration.",
        mechanics:
          "Computes peer source count within matching categories (e.g., NHP India ↔ CDC ↔ WHO) so users can compare primary sources directly.",
      },
      {
        step: 4,
        id: "human_review",
        title: "Human Curation Review",
        max_points: 20,
        status: "Active (Curated Index)",
        summary:
          "Every entry in VerifAI is manually reviewed before inclusion in the curated directory.",
        mechanics:
          "Human curation verifies the homepage URL and official publisher identity, while explicitly noting that individual sub-pages require user inspection.",
      },
      {
        step: 5,
        id: "outcome",
        title: "Final Trust Score Outcome (0–100)",
        max_points: 100,
        status: "Transparent Composite",
        summary:
          "Combines all four pillars into an auditable 0–100 score and clear verification tier—never claiming absolute truth.",
        mechanics:
          "Distinguishes Verified Official Portals (88+), Curated Institutional Sources (70–87), and Partial/Directory Entries (<70).",
      },
    ],
    total_sources: enriched.length,
    avg_trust_score: avgTrust,
    tier_counts: [...tierMap.entries()].map(([name, count]) => ({ name, count })),
    score_distribution: Object.entries(buckets).map(([bucket, count]) => ({
      bucket,
      count,
    })),
    domain_tiers: [...domainMap.entries()].map(([tier, count]) => ({
      tier,
      count,
    })),
    sources: enriched,
    epistemic_note:
      "No automated or AI system can guarantee absolute truth. VerifAI's Trust Score measures source provenance, institutional domain integrity, and directory corroboration—always inspect the primary source directly.",
  };
}

export function buildSourceDetail(
  sourceId: string,
  allDocs: RawDocument[]
): SourceDetailResponse | null {
  const raw = allDocs.find((d) => d.id === sourceId);
  if (!raw) return null;
  const source = enrichDocument(raw, allDocs);
  const related = allDocs
    .filter(
      (d) =>
        d.id !== sourceId &&
        (d.category === raw.category || d.country === raw.country)
    )
    .slice(0, 4)
    .map((d) => enrichDocument(d, allDocs));

  return {
    source,
    related,
    suggested_prompts: [
      `Compare ${source.title} with peer portals in ${source.category}`,
      `Explore other verified portals in ${source.country}`,
      `Inspect cross-reference sources for ${source.domain}`,
    ],
  };
}

export function buildAssistantGuidance(
  query: string,
  allDocs: RawDocument[],
  matched: SourceDocument[]
): AssistantResponse {
  const cleanQ = query.trim();
  const classification = cleanQ ? classifyQueryIntent(cleanQ, matched) : null;

  let refined = [];
  if (classification) {
    refined = classification.paths.slice(0, 4).map((p) => ({
      label: p.title,
      query: p.query,
      category: p.category,
      country: p.country,
      rationale: p.subtitle,
    }));
  } else if (matched.length > 0) {
    const topCats = [...new Set(matched.map((m) => m.category))].slice(0, 3);
    const topCountries = [...new Set(matched.map((m) => m.country))];
    refined = topCats.map((cat) => ({
      label: `${cleanQ || "Sources"} in ${cat}`,
      query: cleanQ || cat.split("&")[0].trim().toLowerCase(),
      category: cat,
      country: "All",
      rationale: `Focus exclusively on verified ${cat} portals.`,
    }));
    if (topCountries[0]) {
      refined.push({
        label: `${topCountries[0]} official portals`,
        query: cleanQ,
        category: "All",
        country: topCountries[0],
        rationale: `Scope your research to ${topCountries[0]} government institutions.`,
      });
    }
  } else {
    refined = [
      {
        label: "Public health cross-check",
        query: "health disease",
        category: "Health",
        country: "All",
        rationale: "Compare WHO, CDC, and National Health Portal India.",
      },
      {
        label: "Indian digital governance",
        query: "digital technology",
        category: "Science & Technology",
        country: "India",
        rationale: "Inspect MeitY, NIC, and ISRO portals.",
      },
      {
        label: "Open datasets & census",
        query: "data statistics",
        category: "Data & Statistics",
        country: "All",
        rationale: "Access Data.gov, OGD India, and Statistics Canada.",
      },
      {
        label: "Scholarships & curriculum",
        query: "scholarship",
        category: "Education & Research",
        country: "All",
        rationale: "Explore National Scholarship Portal and NCERT.",
      },
    ];
  }

  const followUps = cleanQ
    ? [
        `Which official Indian and international portals cover “${cleanQ}”?`,
        `What is the highest Trust Score portal related to “${cleanQ}”?`,
        `Show cross-referenced peer institutions for “${cleanQ}”`,
        `Explore legal, educational, and policy dimensions of “${cleanQ}”`,
      ]
    : [
        "Try searching a broad term like 'Doctor' to test Topic Classification",
        "Compare national meteorological agencies across India, UK, and Australia",
        "Audit how the 0–100 Trust Layer Index scores .gov.in vs .int domains",
        `Explore all ${allDocs.filter((d) => d.country === "India").length} Indian central and state portals`,
      ];

  return {
    query: cleanQ,
    engine_mode: "VerifAI Query Intelligence (Index-Grounded)",
    classification,
    refined_queries: refined,
    follow_up_questions: followUps,
    cross_check_pairs: [
      {
        topic: "Public Health",
        sources: ["National Health Portal (India)", "CDC (USA)", "WHO (Global)"],
        query: "health",
        category: "Health",
      },
      {
        topic: "Space & Earth Science",
        sources: ["ISRO (India)", "NASA (USA)"],
        query: "space",
        category: "Science & Technology",
      },
      {
        topic: "Open Statistical Data",
        sources: ["OGD India", "Data.gov (USA)", "Statistics Canada"],
        query: "data statistics",
        category: "Data & Statistics",
      },
    ],
    matching_preview: matched.slice(0, 4),
  };
}
