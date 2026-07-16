export { StudentLearningSupport } from './StudentLearningSupport';
export { NotesSection } from './components/NotesSection';
export { DiscussionsSection } from './components/DiscussionsSection';
export { ResourcesSection } from './components/ResourcesSection';
export { RepeatSessionCard } from './components/RepeatSessionCard';
export { MobileTabNav } from './components/MobileTabNav';
export { PageHeader } from './components/PageHeader';
export {
  useLearningSupportNotes,
  useLearningSupportDiscussions,
  useLearningSupportResources,
  useLearningSupportRepeat,
} from './api/queries';
export { learningSupportService } from './api/learningSupportService';
export { useLearningSupportSession } from './hooks/useLearningSupportSession';
export type {
  TeacherNoteDTO,
  DiscussionDTO,
  ResourceDTO,
  RepeatSessionDTO,
  LearningSupportSection,
  LearningSupportQueryParams,
} from './types';
