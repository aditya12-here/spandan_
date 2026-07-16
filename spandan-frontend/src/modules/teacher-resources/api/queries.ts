import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/state/queryKeys';
import { resourcesService } from './resourcesService';
import type {
  CreateResourceRequest,
  UpdateResourceRequest,
  CreateResourceCategoryRequest,
  UpdateResourceCategoryRequest,
  ResourceFilters,
} from '../types';

export function useResources(sessionId: string, filters?: ResourceFilters) {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.list(sessionId, filters as Record<string, unknown>),
    queryFn: () => resourcesService.getResources(sessionId),
    staleTime: 30_000,
    enabled: !!sessionId,
    select: (data) => {
      let filtered = data;
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter((r) => r.title.toLowerCase().includes(q));
      }
      if (filters?.categoryId) {
        filtered = filtered.filter((r) => r.categoryId === filters.categoryId);
      }
      if (filters?.type && filters.type !== 'all') {
        filtered = filtered.filter((r) => r.type === filters.type);
      }
      if (filters?.publishStatus && filters.publishStatus !== 'all') {
        filtered = filtered.filter(
          (r) => r.publishStatus === filters.publishStatus,
        );
      }
      return filtered;
    },
  });
}

export function useResourceDetail(resourceId: string | null) {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.detail(resourceId ?? ''),
    queryFn: () => resourcesService.getResource(resourceId!),
    staleTime: 30_000,
    enabled: !!resourceId,
  });
}

export function useResourceCategories() {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.categories(),
    queryFn: () => resourcesService.getCategories(),
    staleTime: 5 * 60_000,
  });
}

export function usePublishStatus(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.publishStatus(sessionId),
    queryFn: () => resourcesService.getPublishStatus(sessionId),
    staleTime: 30_000,
    enabled: !!sessionId,
  });
}

export function useResourceHistory(sessionId?: string) {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.history(sessionId ?? ''),
    queryFn: () =>
      sessionId
        ? resourcesService.getSessionHistory(sessionId)
        : Promise.resolve([]),
    staleTime: 2 * 60_000,
    enabled: !!sessionId,
  });
}

export function useResourceDetailHistory(resourceId: string | null) {
  return useQuery({
    queryKey: queryKeys.learningSupport.teacherResources.historyDetail(resourceId ?? ''),
    queryFn: () => resourcesService.getResourceHistory(resourceId!),
    staleTime: 2 * 60_000,
    enabled: !!resourceId,
  });
}

export function useCreateResourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: CreateResourceRequest;
    }) => resourcesService.createResource(sessionId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.list(
          variables.sessionId,
        ),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.publishStatus(
          variables.sessionId,
        ),
      });
    },
  });
}

export function useUpdateResourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      resourceId,
      data,
    }: {
      resourceId: string;
      data: UpdateResourceRequest;
    }) => resourcesService.updateResource(resourceId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.detail(
          variables.resourceId,
        ),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.historyDetail(
          variables.resourceId,
        ),
      });
    },
  });
}

export function useDeleteResourceMutation() {
  return useMutation({
    mutationFn: (resourceId: string) =>
      resourcesService.deleteResource(resourceId),
  });
}

export function usePublishResourceMutation() {
  return useMutation({
    mutationFn: (resourceId: string) =>
      resourcesService.publishResource(resourceId),
  });
}

export function useUnpublishResourceMutation() {
  return useMutation({
    mutationFn: (resourceId: string) =>
      resourcesService.unpublishResource(resourceId),
  });
}

export function usePublishAllResourcesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      resourcesService.publishAllResources(sessionId),
    onSuccess: (_data, sessionId) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.list(sessionId),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.publishStatus(
          sessionId,
        ),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.history(sessionId),
      });
    },
  });
}

export function useUnpublishAllResourcesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      resourcesService.unpublishAllResources(sessionId),
    onSuccess: (_data, sessionId) => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.list(sessionId),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.publishStatus(
          sessionId,
        ),
      });
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.history(sessionId),
      });
    },
  });
}

export function useCreateCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateResourceCategoryRequest) =>
      resourcesService.createCategory(data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.categories(),
      });
    },
  });
}

export function useUpdateCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      categoryId,
      data,
    }: {
      categoryId: string;
      data: UpdateResourceCategoryRequest;
    }) => resourcesService.updateCategory(categoryId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.categories(),
      });
    },
  });
}

export function useDeleteCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) =>
      resourcesService.deleteCategory(categoryId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: queryKeys.learningSupport.teacherResources.categories(),
      });
    },
  });
}
