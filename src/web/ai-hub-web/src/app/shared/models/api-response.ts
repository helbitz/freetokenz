/// <summary>Mirrors AiHub.Shared.ApiResponse&lt;T&gt; (Phase 0.2b).</summary>
export interface ApiResponse<T> {
  success: boolean;
  data?: T | null;
  error?: ApiError | null;
  pagination?: PaginationMeta | null;
  generatedAtUtc?: string;
}

export interface ApiError {
  code: string;
  message: string;
  status: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/// <summary>Provenance DTO (IDEA §38, §40).</summary>
export interface Provenance {
  sourceUrl?: string;
  sourceType?: string;
  discoveredAtUtc?: string;
  verifiedAtUtc?: string;
  verificationMethod?: string;
  confidence?: string;
  lastVerifiedUtc?: string;
  freshnessCategory?: string;
}

export interface ProviderSummary {
  id: string;
  slug: string;
  name: string;
  logoStorageKey?: string;
  apiCompatible: boolean;
  openAiCompatible: boolean;
  reliabilityScore?: number;
  provenance?: Provenance;
}

export interface ModelSummary {
  id: string;
  slug: string;
  name: string;
  developer?: string;
  parameterCountB?: number;
  contextWindow?: number;
  modalities?: string;
  provenance?: Provenance;
}

export interface FreeOfferSummary {
  id: string;
  providerName: string;
  modelName: string;
  accessType: string;
  requestsPerDay?: number;
  requestsPerMinute?: number;
  inputTokensPerMonth?: number;
  outputTokensPerMonth?: number;
  contextWindow?: number;
  toolCalling: boolean;
  vision: boolean;
  api: boolean;
  provenance?: Provenance;
}

export interface ChangeEventSummary {
  id: string;
  changeType: string;
  modelName?: string;
  providerName?: string;
  occurredAtUtc: string;
  oldValue?: string;
  newValue?: string;
  confidence?: string;
  manuallyVerified: boolean;
}
