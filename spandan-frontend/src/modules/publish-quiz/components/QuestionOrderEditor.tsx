import { useState, useCallback } from 'react';
import { GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import type { QuestionLibraryItem } from '../types';

interface QuestionOrderEditorProps {
  questions: QuestionLibraryItem[];
  order: string[];
  onReorder: (order: string[]) => void;
}

export function QuestionOrderEditor({ questions, order, onReorder }: QuestionOrderEditorProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const orderedQuestions = order
    .map((id) => questions.find((q) => q.id === id))
    .filter((q): q is QuestionLibraryItem => q !== undefined);

  const moveUp = useCallback(
    (index: number) => {
      if (index === 0) return;
      const newOrder = [...order];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      onReorder(newOrder);
    },
    [order, onReorder],
  );

  const moveDown = useCallback(
    (index: number) => {
      if (index === order.length - 1) return;
      const newOrder = [...order];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      onReorder(newOrder);
    },
    [order, onReorder],
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      setDragIndex(index);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
    },
    [],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (dragIndex === null || dragIndex === index) return;
      const newOrder = [...order];
      const [dragged] = newOrder.splice(dragIndex, 1);
      newOrder.splice(index, 0, dragged);
      onReorder(newOrder);
      setDragIndex(index);
    },
    [dragIndex, order, onReorder],
  );

  const handleDragEnd = useCallback(() => {
    setDragIndex(null);
  }, []);

  if (orderedQuestions.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-center" role="status">
        <p className="text-muted-foreground">No questions selected. Go back and select questions first.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        Drag questions or use the arrows to arrange publication order. Question 1 appears first.
      </p>
      <ul className="space-y-2" role="list" aria-label="Question order">
        {orderedQuestions.map((question, index) => (
          <li key={question.id}>
            <div
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-3 p-3 rounded-md border bg-card transition-shadow ${
                dragIndex === index ? 'shadow-md ring-2 ring-primary' : ''
              }`}
            >
              <div className="flex items-center gap-1 shrink-0" aria-label="Drag handle">
                <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
              </div>
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium shrink-0">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{question.questionText}</p>
                <p className="text-xs text-muted-foreground">{question.questionType}</p>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                <button
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                  className="p-1 rounded hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label={`Move question ${index + 1} up`}
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => moveDown(index)}
                  disabled={index === order.length - 1}
                  className="p-1 rounded hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label={`Move question ${index + 1} down`}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
