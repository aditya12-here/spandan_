import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/state/queryKeys';
import { interventionsService } from './interventionsService';
import type {
  TeacherNoteDTO,
  DiscussionDTO,
  ResourceDTO,
  RepeatSessionDTO,
  CreateNoteRequest,
  UpdateNoteRequest,
  CreateDiscussionRequest,
  UpdateDiscussionRequest,
  CreateResourceRequest,
  CreateRepeatSessionRequest,
  UpdateRepeatSessionRequest,
  PublishRequest,
  AcknowledgementSummaryDTO,
  InterventionEffectivenessDTO,
} from './types';

function useInterventionNotes(sessionId: string | null) {
  return useQuery<TeacherNoteDTO[]>({
    queryKey: queryKeys.learningSupport.notes(sessionId ?? ''),
    queryFn: () => interventionsService.getNotes(sessionId!),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useCreateNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: CreateNoteRequest;
    }) => interventionsService.createNote(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.notes(variables.sessionId),
      });
    },
  });
}

function useUpdateNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      noteId,
      data,
    }: {
      noteId: string;
      data: UpdateNoteRequest;
    }) => interventionsService.updateNote(noteId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.all,
      });
    },
  });
}

function useDeleteNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ noteId }: { noteId: string }) =>
      interventionsService.deleteNote(noteId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.all,
      });
    },
  });
}

function useInterventionDiscussions(sessionId: string | null) {
  return useQuery<DiscussionDTO[]>({
    queryKey: queryKeys.learningSupport.discussions(sessionId ?? ''),
    queryFn: () => interventionsService.getDiscussions(sessionId!),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useCreateDiscussionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: CreateDiscussionRequest;
    }) => interventionsService.createDiscussion(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.discussions(variables.sessionId),
      });
    },
  });
}

function useUpdateDiscussionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      discussionId,
      data,
    }: {
      discussionId: string;
      data: UpdateDiscussionRequest;
    }) => interventionsService.updateDiscussion(discussionId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.all,
      });
    },
  });
}

function useDeleteDiscussionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ discussionId }: { discussionId: string }) =>
      interventionsService.deleteDiscussion(discussionId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.all,
      });
    },
  });
}

function useInterventionResources(sessionId: string | null) {
  return useQuery<ResourceDTO[]>({
    queryKey: queryKeys.learningSupport.resources(sessionId ?? ''),
    queryFn: () => interventionsService.getResources(sessionId!),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useCreateResourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: CreateResourceRequest;
    }) => interventionsService.createResource(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.resources(variables.sessionId),
      });
    },
  });
}

function useDeleteResourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ resourceId }: { resourceId: string }) =>
      interventionsService.deleteResource(resourceId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.all,
      });
    },
  });
}

function useInterventionRepeat(sessionId: string | null) {
  return useQuery<RepeatSessionDTO | null>({
    queryKey: queryKeys.learningSupport.repeat(sessionId ?? ''),
    queryFn: () => interventionsService.getRepeatSession(sessionId!),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useCreateRepeatMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: CreateRepeatSessionRequest;
    }) => interventionsService.createRepeatSession(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.repeat(variables.sessionId),
      });
    },
  });
}

function useUpdateRepeatMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: UpdateRepeatSessionRequest;
    }) => interventionsService.updateRepeatSession(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.repeat(variables.sessionId),
      });
    },
  });
}

function useCancelRepeatMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId }: { sessionId: string }) =>
      interventionsService.cancelRepeatSession(sessionId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.repeat(variables.sessionId),
      });
    },
  });
}

function usePublishMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: PublishRequest;
    }) => interventionsService.publish(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.notes(variables.sessionId),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.discussions(variables.sessionId),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.resources(variables.sessionId),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.repeat(variables.sessionId),
      });
      qc.invalidateQueries({
        queryKey:
          queryKeys.learningSupport.teacherInterventions.acknowledgements(
            variables.sessionId,
          ),
      });
    },
  });
}

function useAcknowledgements(sessionId: string | null) {
  return useQuery<AcknowledgementSummaryDTO>({
    queryKey:
      queryKeys.learningSupport.teacherInterventions.acknowledgements(
        sessionId ?? '',
      ),
    queryFn: () => interventionsService.getAcknowledgements(sessionId!),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    enabled: !!sessionId,
  });
}

function useEffectiveness(sessionId: string | null) {
  return useQuery<InterventionEffectivenessDTO>({
    queryKey:
      queryKeys.learningSupport.teacherInterventions.effectiveness(
        sessionId ?? '',
      ),
    queryFn: () => interventionsService.getEffectiveness(sessionId!),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: !!sessionId,
  });
}

export {
  useInterventionNotes,
  useCreateNoteMutation,
  useUpdateNoteMutation,
  useDeleteNoteMutation,
  useInterventionDiscussions,
  useCreateDiscussionMutation,
  useUpdateDiscussionMutation,
  useDeleteDiscussionMutation,
  useInterventionResources,
  useCreateResourceMutation,
  useDeleteResourceMutation,
  useInterventionRepeat,
  useCreateRepeatMutation,
  useUpdateRepeatMutation,
  useCancelRepeatMutation,
  usePublishMutation,
  useAcknowledgements,
  useEffectiveness,
};
