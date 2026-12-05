export type ViewId =
  | "search"
  | "discover"
  | "verify"
  | "assistant"
  | "saved"
  | "history"
  | "settings"
  | "about";

export type ThemeMode = "dark" | "light";

export interface UserInfo {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface DirectoryStats {
  sources: number;
  countries: number;
  categories: number;
  india_sources: number;
  avg_trust: number;
}

export interface FeaturedSearch {
  label: string;
  query: string;
  category: string;
}

export interface BootstrapData {
  user: UserInfo;
  stats: DirectoryStats;
  categories: string[];
  countries: string[];
  featured: FeaturedSearch[];
}

export interface TrustPillar {
  key: string;
  label: string;
  score: number;
  max: number;
  detail: string;
}

export interface CorroboratingSource {
  id: string;
  title: string;
  domain: string;
  country: string;
  category: string;
}

export interface TrustProfile {
  trust_score: number;
  verification_tier: string;
  tier_code: "verified" | "institutional" | "partial";
  domain_tier: string;
  cross_ref_count: number;
  corroborating_sources: CorroboratingSource[];
  explanation: string;
  pillars: TrustPillar[];
}

export interface SourceDocument {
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
  match_type?: "direct" | "semantic_concept" | "directory";
  trust_score: number;
  verification_tier: string;
  tier_code: "verified" | "institutional" | "partial";
  trust_profile: TrustProfile;
}

export interface IntentPath {
  id: string;
  title: string;
  subtitle: string;
  query: string;
  category: string;
  country: string;
  icon: string;
  accent: string;
  tag: string;
}

export interface QueryClassification {
  profile_id: string;
  query: string;
  topic_label: string;
  prompt_question: string;
  is_broad: boolean;
  paths: IntentPath[];
}

export interface SynthesisCitation {
  index: number;
  id: string;
  title: string;
  domain: string;
  url: string;
  trust_score: number;
  country: string;
}

export interface QuerySynthesis {
  summary: string;
  avg_trust: number;
  jurisdiction_count: number;
  category_count: number;
  semantic_mapped: boolean;
  citations: SynthesisCitation[];
  related_questions: string[];
  disclaimer: string;
}

export interface SearchResponse {
  query: string;
  count: number;
  results: SourceDocument[];
  categories: string[];
  countries: string[];
  classification: QueryClassification | null;
  synthesis: QuerySynthesis | null;
}

export interface ActivityResponse {
  saved: SourceDocument[];
  history: string[];
}

export interface DiscoveryRail {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  items: SourceDocument[];
}

export interface ResearchJourneyStep {
  label: string;
  source_id: string;
  query: string;
  category: string;
}

export interface ResearchJourney {
  id: string;
  title: string;
  duration: string;
  description: string;
  steps: ResearchJourneyStep[];
}

export interface DiscoverResponse {
  spotlight: SourceDocument[];
  rails: DiscoveryRail[];
  journeys: ResearchJourney[];
  categories: string[];
  countries: string[];
}

export interface VerificationStage {
  step: number;
  id: string;
  title: string;
  max_points: number;
  status: string;
  summary: string;
  mechanics: string;
}

export interface VerificationOverviewResponse {
  stages: VerificationStage[];
  total_sources: number;
  avg_trust_score: number;
  tier_counts: { name: string; count: number }[];
  score_distribution: { bucket: string; count: number }[];
  domain_tiers: { tier: string; count: number }[];
  sources: SourceDocument[];
  epistemic_note: string;
}

export interface SourceDetailResponse {
  source: SourceDocument;
  related: SourceDocument[];
  suggested_prompts: string[];
}

export interface RefinedQuery {
  label: string;
  query: string;
  category: string;
  country: string;
  rationale: string;
}

export interface CrossCheckPair {
  topic: string;
  sources: string[];
  query: string;
  category: string;
}

export interface AssistantResponse {
  query: string;
  engine_mode: string;
  classification: QueryClassification | null;
  refined_queries: RefinedQuery[];
  follow_up_questions: string[];
  cross_check_pairs: CrossCheckPair[];
  matching_preview: SourceDocument[];
}
