import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useQuestionsLibrary } from '@/modules/publish-quiz';
import { useDeleteQuestionMutation } from './api';
import { useLibraryFilters } from './hooks';
import {
  LibrarySearchBar,
  LibraryFilterBar,
  QuestionGrid,
  ReuseButton,
  DeleteConfirmDialog,
} from './components';
import type { QuestionLibraryItem } from '@/modules/publish-quiz/types';

export function QuestionLibrary() {
  const {
    search,
    questionType,
    dateFrom,
    dateTo,
    page,
    pageSize,
    hasActiveFilters,
    queryParams,
    setSearch,
    setFilterType,
    setDateRange,
    goToPage,
    resetFilters,
  } = useLibraryFilters();

  const { data, isLoading, isError, error, refetch } = useQuestionsLibrary(queryParams);
  const navigate = useNavigate();
  const deleteMutation = useDeleteQuestionMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<QuestionLibraryItem | null>(null);

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1;

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }, []);

  const handleReuse = useCallback((id: string) => {
    const params = new URLSearchParams({ selected: id });
    navigate(`/teacher/publish?${params.toString()}`);
  }, [navigate]);

  const handleDeleteRequest = useCallback((id: string) => {
    const question = data?.items.find((q) => q.id === id) ?? null;
    setDeleteTarget(question);
  }, [data]);

  const handleDeleteConfirm = useCallback(() => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  }, [deleteTarget, deleteMutation]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  return (
    <main role="main" aria-label="Question Library">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Question Library</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Browse and reuse your published questions.
            </p>
          </div>
          <ReuseButton selectedIds={selectedIds} />
        </div>

        <div className="space-y-4">
          <LibrarySearchBar value={search} onChange={setSearch} />
          <LibraryFilterBar
            selectedType={questionType}
            dateFrom={dateFrom}
            dateTo={dateTo}
            hasActiveFilters={hasActiveFilters}
            onTypeChange={setFilterType}
            onDateRangeChange={setDateRange}
            onReset={resetFilters}
          />
        </div>

        <QuestionGrid
          data={data}
          isLoading={isLoading}
          isError={isError}
          error={error}
          refetch={refetch}
          selectedIds={selectedIds}
          hasActiveFilters={hasActiveFilters}
          onToggleSelect={toggleSelect}
          onReuse={handleReuse}
          onDelete={handleDeleteRequest}
        />

        {data && data.total > pageSize && (
          <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-input hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const pageNum = i + 1;
              const isCurrent = pageNum === page;
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`w-8 h-8 text-sm rounded-md ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-input hover:bg-muted'
                  }`}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-input hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          </nav>
        )}
      </div>

      <DeleteConfirmDialog
        question={deleteTarget}
        isPending={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </main>
  );
}

export default QuestionLibrary;
