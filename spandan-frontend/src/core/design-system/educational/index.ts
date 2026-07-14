// Public API for the Educational foundation components.
//
// Domain compositions over Card + primitive UI. Used by:
//   modules/student/*  (SectionCard, DiscussionCard, HomeworkCard, CourseProgressCard, EvaluationCard)
//   modules/teacher/*  (SectionCard, InterventionCard, DiscussionCard, QuestionTypeBadge, RecommendationCard)
//   modules/admin/*    (QuestionTypeBadge, EvaluationCard, RecommendationCard)

export { SectionCard } from './SectionCard';
export type { SectionCardProps } from './SectionCard';

export { InterventionCard } from './InterventionCard';
export type { InterventionCardProps } from './InterventionCard';

export { RecommendationCard } from './RecommendationCard';
export type { RecommendationCardProps } from './RecommendationCard';

export { EvaluationCard } from './EvaluationCard';
export type {
  EvaluationCardProps,
  EvaluationCriterion,
} from './EvaluationCard';

export { DiscussionCard } from './DiscussionCard';
export type {
  DiscussionCardProps,
  DiscussionParticipant,
} from './DiscussionCard';

export { HomeworkCard } from './HomeworkCard';
export type {
  HomeworkCardProps,
  HomeworkStatus,
} from './HomeworkCard';

export { CourseProgressCard } from './CourseProgressCard';
export type { CourseProgressCardProps } from './CourseProgressCard';

export { QuestionTypeBadge } from './QuestionTypeBadge';
export type {
  QuestionTypeBadgeProps,
  QuestionType,
} from './QuestionTypeBadge';