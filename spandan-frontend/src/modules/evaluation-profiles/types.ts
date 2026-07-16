/**
 * Evaluation Profiles — domain types.
 *
 * DTOs mirror the expected backend shapes from the Analytics Service.
 * All endpoints are new; types represent the planned contract.
 */

/** A single weighted metric within an evaluation profile. */
export interface WeightedMetric {
  metricId: string;
  metricName: string;
  weight: number; // 0-100
}

/** Categorization strategy applied by a profile. */
export interface CategorizationStrategy {
  type: 'threshold' | 'percentile' | 'custom';
  config: Record<string, unknown>;
}

/** List-item DTO returned by GET /evaluation-profiles. */
export interface EvaluationProfileDTO {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  metrics: WeightedMetric[];
  categorizationStrategy: CategorizationStrategy;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/** Available metric definition returned by GET /evaluation-profiles/metrics. */
export interface EvaluationMetricDTO {
  id: string;
  name: string;
  description: string;
  defaultValue: number;
}

/** Request body for create and update. */
export interface CreateProfileRequest {
  name: string;
  description?: string;
  metrics: { metricId: string; weight: number }[];
  categorizationStrategy: CategorizationStrategy;
}

/** Update request is identical to create (PUT replaces the resource). */
export type UpdateProfileRequest = CreateProfileRequest;

/** Simulated preview result computed client-side from form state. */
export interface PreviewResultDTO {
  simulatedAccuracy: number;
  simulatedParticipation: number;
  categoryDistribution: {
    category: string;
    count: number;
    percentage: number;
  }[];
}
