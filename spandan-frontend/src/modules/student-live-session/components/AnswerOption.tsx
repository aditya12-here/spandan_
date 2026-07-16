interface AnswerOptionProps {
  id: string;
  text: string;
  index: number;
  selected: boolean;
  disabled: boolean;
  revealed: boolean;
  isCorrect: boolean;
  isIncorrect: boolean;
  onSelect: (id: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function AnswerOption({
  id,
  text,
  index,
  selected,
  disabled,
  revealed,
  isCorrect,
  isIncorrect,
  onSelect,
}: AnswerOptionProps) {
  const baseClass =
    'w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all duration-200 text-left';

  let stateClass = 'border-gray-200 bg-white hover:border-indigo-300 cursor-pointer';

  if (selected && !revealed) {
    stateClass = 'border-indigo-500 bg-indigo-50';
  }

  if (revealed && isCorrect) {
    stateClass = 'border-emerald-500 bg-emerald-50';
  }

  if (revealed && isIncorrect) {
    stateClass = 'border-red-300 bg-red-50 opacity-70';
  }

  if (disabled && !revealed && !selected) {
    stateClass = 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60';
  }

  function handleClick() {
    if (!disabled) onSelect(id);
  }

  return (
    <button
      type="button"
      className={`${baseClass} ${stateClass}`}
      onClick={handleClick}
      disabled={disabled}
    >
      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
        {LETTERS[index] ?? index + 1}
      </span>
      <span className="text-sm font-medium text-gray-800">{text}</span>
      {revealed && isCorrect && (
        <span className="ml-auto text-emerald-600 text-sm font-semibold">Correct</span>
      )}
      {revealed && isIncorrect && (
        <span className="ml-auto text-red-500 text-sm font-semibold">Incorrect</span>
      )}
    </button>
  );
}
