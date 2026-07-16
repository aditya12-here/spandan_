/**
 * Admin Evaluation Profiles — re-export from the shared evaluation-profiles module.
 *
 * The EvaluationProfiles page is teacher-owned but admins also need access.
 * Both roles share the same component; access control (ownership) is
 * enforced by the backend on profile operations.
 */
export { EvaluationProfiles as AdminEvaluationProfiles } from '@/modules/evaluation-profiles';
