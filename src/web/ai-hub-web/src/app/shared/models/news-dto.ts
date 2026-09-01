import { Provenance } from './api-response';

// NewsArticle DTOs (mirrors AiHub.Shared.Dtos.NewsSummaryDto / NewsDetailDto)
export interface NewsSummaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  whyUsersCare: string | null;
  whoIsAffected: string | null;
  technicalDetails: string | null;
  publishedDate: string | null;
  metaDescription: string | null;
  confidence: string | null;
  provenance: Provenance | null;
}

export interface NewsDetailDto extends NewsSummaryDto {
  contentMarkdown: string | null;
}

// Tutorial DTOs (mirrors AiHub.Shared.Dtos.TutorialSummaryDto / TutorialDetailDto)
export interface TutorialSummaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  difficulty: string | null;
  estimatedTime: string | null;
  requiredHardware: string | null;
  operatingSystem: string | null;
  modelsTested: string | null;
  lastTested: string | null;
  confidence: string | null;
  provenance: Provenance | null;
}

export interface TutorialDetailDto extends TutorialSummaryDto {
  contentMarkdown: string | null;
  softwareVersions: string | null;
  version: number;
}

// WikiGlossary DTOs (mirrors AiHub.Shared.Dtos.WikiGlossaryDto / WikiEntryDto)
export interface WikiGlossaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  contentMarkdown: string | null;
  relatedModels: string[];
  relatedTutorials: string[];
}

export interface WikiEntryDto {
  id: string;
  slug: string;
  term: string;
  definition: string;
  category: string | null;
  seeAlso: string[];
}

// Content management DTOs (mirrors AiHub.Shared.Dtos.ContentDto / ContentVersionDto)
export interface ContentDto {
  id: string;
  slug: string;
  title: string;
  contentMarkdown: string | null;
  contentType: string;
  status: string;
  version: number;
  createdAtUtc: string;
  updatedAtUtc: string;
  author: string | null;
}

export interface ContentVersionDto {
  id: string;
  contentId: string;
  version: number;
  contentMarkdown: string | null;
  changedAtUtc: string;
  changedBy: string | null;
}

// WikiGlossary DTOs (mirrors AiHub.Shared.Dtos.WikiGlossaryDto / WikiEntryDto)
export interface WikiGlossaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  contentMarkdown: string | null;
  relatedModels: string[];
  relatedTutorials: string[];
}

export interface WikiEntryDto {
  id: string;
  slug: string;
  term: string;
  definition: string;
  category: string | null;
  seeAlso: string[];
}