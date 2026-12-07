export interface RecommendationDto {
  id: string;
  title: string;
  description?: string;
  modelSlug?: string;
  providerSlug?: string;
  runtimeSlug?: string;
  quantization?: string;
  reasoning?: string;
  score?: number;
  recommendationType: string;
  parametersB?: number;
  contextWindow?: number;
}
