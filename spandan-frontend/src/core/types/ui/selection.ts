export interface SelectionState {
  mode: SelectionMode;
  selectedIds: string[];
  lastSelectedId: string | null;
  range: SelectionRange | null;
  isAllSelected: boolean;
}

export type SelectionMode = 'single' | 'multiple' | 'range' | 'none';

export interface SelectionRange {
  start: string;
  end: string;
}
