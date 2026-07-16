import { useState } from 'react';
import { Plus, BookOpen, Edit, Copy, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  Badge,
  Skeleton,
  EmptyState,
  ErrorBanner,
} from '@/core/design-system/components';
import { useEvaluationProfiles, useDeleteProfileMutation, useDuplicateProfileMutation } from './api';
import type { EvaluationProfileDTO } from './types';

/**
 * Evaluation Profiles page.
 *
 * Shared by teacher (`/teacher/evaluation-profiles`) and admin
 * (`/admin/evaluation-profiles` via re-export).
 *
 * Phase 2 deliverable: list + create/edit dialog + delete confirm.
 * This skeleton provides the read-only list with action stubs.
 * The full dialog CRUD will be added in a follow-up pass.
 */
export function EvaluationProfiles() {
  const { data: profiles, isLoading, isError, error, refetch } = useEvaluationProfiles();
  const deleteMutation = useDeleteProfileMutation();
  const duplicateMutation = useDuplicateProfileMutation();
  const [deleteTarget, setDeleteTarget] = useState<EvaluationProfileDTO | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-heading-1 text-text-primary m-0">Evaluation Profiles</h1>
          <p className="text-body text-text-secondary mt-1 m-0">
            Create and manage evaluation configurations.
          </p>
        </div>
        <Button variant="primary">
          <Plus className="h-4 w-4 mr-1 inline" />
          Create Profile
        </Button>
      </div>

      {/* Error */}
      {isError && (
        <ErrorBanner
          title="Failed to load evaluation profiles"
          description={error?.message ?? 'An unexpected error occurred.'}
          retry={
            <Button variant="ghost" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          }
        />
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardBody>
                <Skeleton className="h-5 w-40 mb-2" />
                <Skeleton className="h-4 w-60 mb-4" />
                <Skeleton className="h-4 w-32" />
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && profiles && profiles.length === 0 && (
        <EmptyState
          icon={<BookOpen className="h-8 w-8 text-text-tertiary" />}
          title="No evaluation profiles yet"
          description="Create one to configure how student performance is evaluated."
          action={
            <Button variant="primary">
              <Plus className="h-4 w-4 mr-1 inline" />
              Create Profile
            </Button>
          }
        />
      )}

      {/* Profile list */}
      {!isLoading && !isError && profiles && profiles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              onEdit={() => {
                /* Phase 2: open edit dialog */
              }}
              onDuplicate={() => {
                void duplicateMutation.mutate(profile.id);
              }}
              onDelete={() => setDeleteTarget(profile)}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle id="delete-dialog-title">Delete Evaluation Profile</CardTitle>
              <CardDescription>
                Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action
                cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardBody>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  loading={deleteMutation.isPending}
                  onClick={() => {
                    void deleteMutation.mutate(deleteTarget.id, {
                      onSuccess: () => setDeleteTarget(null),
                    });
                  }}
                >
                  Delete
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ProfileCard                                                               */
/* -------------------------------------------------------------------------- */

function ProfileCard({
  profile,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  profile: EvaluationProfileDTO;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="flex flex-col">
      <CardBody className="flex-1">
        <h3 className="text-heading-4 text-text-primary m-0">{profile.name}</h3>
        {profile.description && (
          <p className="text-body-sm text-text-secondary mt-1 m-0 line-clamp-2">
            {profile.description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3">
          <Badge variant="neutral">
            {profile.metrics.length} metric{profile.metrics.length !== 1 ? 's' : ''}
          </Badge>
          <Badge variant="info">
            {profile.categorizationStrategy.type}
          </Badge>
        </div>
        <p className="text-caption text-text-tertiary mt-2 m-0">
          Created {new Date(profile.createdAt).toLocaleDateString()}
        </p>
      </CardBody>
      <div className="flex items-center gap-1 px-4 pb-4">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Edit className="h-3.5 w-3.5 mr-1 inline" />
          Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={onDuplicate}>
          <Copy className="h-3.5 w-3.5 mr-1 inline" />
          Duplicate
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5 mr-1 inline" />
          Delete
        </Button>
      </div>
    </Card>
  );
}

export default EvaluationProfiles;
