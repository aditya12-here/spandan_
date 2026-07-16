import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { StudentTable } from '../components/StudentTable';
import type { StudentCategoryDTO } from '@/modules/teacher-analytics/api/types';
import type { FilterState } from '../components/SearchFilterBar';

afterEach(cleanup);

const baseFilters: FilterState = {
  search: '',
  accuracyCategory: 'all',
  participationCategory: 'all',
};

const students: StudentCategoryDTO[] = [
  { studentId: 's1', fullName: 'Aditya Sharma', accuracy: 92, participation: 85, accuracyCategory: 'high', participationCategory: 'high' },
  { studentId: 's2', fullName: 'Priya Patel', accuracy: 65, participation: 70, accuracyCategory: 'medium', participationCategory: 'medium' },
  { studentId: 's3', fullName: 'Rahul Verma', accuracy: 40, participation: 30, accuracyCategory: 'low', participationCategory: 'low' },
];

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('StudentTable', () => {
  it('shows loading skeleton', () => {
    const { container } = renderWithRouter(
      <StudentTable
        data={undefined}
        isLoading={true}
        isError={false}
        filters={baseFilters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBe(5);
  });

  it('shows error banner on error', () => {
    renderWithRouter(
      <StudentTable
        data={undefined}
        isLoading={false}
        isError={true}
        filters={baseFilters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Failed to load students.')).toBeTruthy();
  });

  it('shows empty state when no data', () => {
    renderWithRouter(
      <StudentTable
        data={[]}
        isLoading={false}
        isError={false}
        filters={baseFilters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('No students in this classroom.')).toBeTruthy();
  });

  it('shows no-results state when filters match nothing', () => {
    const filters: FilterState = { search: 'zzzzz', accuracyCategory: 'all', participationCategory: 'all' };
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={filters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('No students match your search or filters.')).toBeTruthy();
  });

  it('renders student rows', () => {
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={baseFilters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Aditya Sharma')).toBeTruthy();
    expect(screen.getByText('Priya Patel')).toBeTruthy();
    expect(screen.getByText('Rahul Verma')).toBeTruthy();
  });

  it('filters by search term', () => {
    const filters: FilterState = { search: 'priya', accuracyCategory: 'all', participationCategory: 'all' };
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={filters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Priya Patel')).toBeTruthy();
    expect(screen.queryByText('Aditya Sharma')).toBeNull();
    expect(screen.queryByText('Rahul Verma')).toBeNull();
  });

  it('filters by accuracy category', () => {
    const filters: FilterState = { search: '', accuracyCategory: 'high', participationCategory: 'all' };
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={filters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Aditya Sharma')).toBeTruthy();
    expect(screen.queryByText('Priya Patel')).toBeNull();
  });

  it('filters by participation category', () => {
    const filters: FilterState = { search: '', accuracyCategory: 'all', participationCategory: 'low' };
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={filters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Rahul Verma')).toBeTruthy();
    expect(screen.queryByText('Aditya Sharma')).toBeNull();
  });

  it('combines search and category filter', () => {
    const filters: FilterState = { search: 'sharma', accuracyCategory: 'high', participationCategory: 'all' };
    renderWithRouter(
      <StudentTable
        data={students}
        isLoading={false}
        isError={false}
        filters={filters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Aditya Sharma')).toBeTruthy();
  });

  it('paginates results', () => {
    const manyStudents = Array.from({ length: 25 }, (_, i) => ({
      studentId: `s${i}`,
      fullName: `Student ${i}`,
      accuracy: 50,
      participation: 50,
      accuracyCategory: 'medium' as const,
      participationCategory: 'medium' as const,
    }));
    renderWithRouter(
      <StudentTable
        data={manyStudents}
        isLoading={false}
        isError={false}
        filters={baseFilters}
        page={1}
        pageSize={20}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getByText('Student 0')).toBeTruthy();
    expect(screen.getByText('Student 19')).toBeTruthy();
    expect(screen.queryByText('Student 20')).toBeNull();
  });
});
