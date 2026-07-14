// Teacher API public surface.
export { sessionsService } from './sessionsService';
export type { SessionDTO, CurrentQuestionDTO, SessionsService } from './sessionsService';
export { useSessionsList, useSessionDetail, useCurrentQuestion } from './queries';
export {
  useStartSessionMutation,
  useEndSessionMutation,
  useCreateSessionMutation,
} from './mutations';
