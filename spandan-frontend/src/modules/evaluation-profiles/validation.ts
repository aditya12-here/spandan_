import { z } from 'zod/v4';

/** Weight per metric: must be between 0 and 100. */
const weightedMetricSchema = z.object({
  metricId: z.string().min(1, 'Metric ID is required'),
  metricName: z.string().min(1, 'Metric name is required'),
  weight: z
    .number({ error: 'Weight must be a number' })
    .min(0, 'Weight must be at least 0')
    .max(100, 'Weight must be at most 100'),
});

/** Categorization strategy schema. */
const categorizationStrategySchema = z.object({
  type: z.enum(['threshold', 'percentile', 'custom'], {
    error: 'Select a categorization strategy',
  }),
  config: z.record(z.string(), z.unknown()).default({}),
});

/**
 * Full profile form schema used for both create and edit.
 *
 * - name: required, 1-200 chars
 * - description: optional, max 1000 chars
 * - metrics: at least one selected metric
 * - categorizationStrategy: required
 */
export const profileFormSchema = z.object({
  name: z
    .string({ error: 'Profile name is required' })
    .min(1, 'Profile name is required')
    .max(200, 'Profile name must be 200 characters or fewer'),
  description: z
    .string()
    .max(1000, 'Description must be 1000 characters or fewer')
    .optional()
    .or(z.literal('')),
  metrics: z
    .array(weightedMetricSchema, { error: 'Select at least one metric' })
    .min(1, 'Select at least one metric'),
  categorizationStrategy: categorizationStrategySchema,
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
