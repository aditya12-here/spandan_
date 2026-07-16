import { Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ReuseButtonProps {
  selectedIds: string[];
}

export function ReuseButton({ selectedIds }: ReuseButtonProps) {
  const navigate = useNavigate();

  if (selectedIds.length === 0) return null;

  const handleReuse = () => {
    const params = new URLSearchParams({ selected: selectedIds.join(',') });
    navigate(`/teacher/publish?${params.toString()}`);
  };

  return (
    <button
      onClick={handleReuse}
      className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
    >
      <Share2 className="w-4 h-4" />
      Reuse Selected ({selectedIds.length})
    </button>
  );
}
