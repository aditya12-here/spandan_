import type { Iso8601Date } from '@/core/api/types';
import type { ResourceDTO } from '@/modules/student-learning-support/types';

export type { ResourceDTO };

export interface CreateResourceRequest {
  title: string;
  description?: string;
  type: ResourceDTO['type'];
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
}

export interface UpdateResourceRequest {
  title?: string;
  description?: string;
  type?: ResourceDTO['type'];
  url?: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
}

export interface ResourceCategoryDTO {
  id: string;
  name: string;
  color?: string;
  resourceCount: number;
  createdAt: Iso8601Date;
}

export interface CreateResourceCategoryRequest {
  name: string;
  color?: string;
}

export interface UpdateResourceCategoryRequest {
  name?: string;
  color?: string;
}

export interface ResourceVersionDTO {
  id: string;
  resourceId: string;
  title: string;
  description?: string;
  type: ResourceDTO['type'];
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  categoryId?: string;
  changedBy: string;
  changedAt: Iso8601Date;
  changeType: 'created' | 'updated' | 'published' | 'unpublished' | 'deleted';
}

export interface ResourcePublishStatusDTO {
  sessionId: string;
  total: number;
  published: number;
  draft: number;
  resources: {
    id: string;
    title: string;
    publishStatus: 'draft' | 'published';
    publishedAt?: Iso8601Date;
  }[];
}

export interface ResourceFilters {
  search?: string;
  categoryId?: string;
  type?: ResourceDTO['type'] | 'all';
  publishStatus?: 'draft' | 'published' | 'all';
}
