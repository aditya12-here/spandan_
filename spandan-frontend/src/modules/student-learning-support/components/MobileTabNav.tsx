import { BookOpen, MessageSquare, Paperclip, Calendar } from 'lucide-react';
import type { LearningSupportSection } from '../types';

interface MobileTabNavProps {
  activeSection: LearningSupportSection;
  onSectionChange: (section: LearningSupportSection) => void;
  sectionAvailability: Record<LearningSupportSection, boolean>;
}

const TABS: Array<{
  id: LearningSupportSection;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'notes', label: 'Notes', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'discussions', label: 'Discussions', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'resources', label: 'Resources', icon: <Paperclip className="w-4 h-4" /> },
  { id: 'repeat', label: 'Repeat', icon: <Calendar className="w-4 h-4" /> },
];

export function MobileTabNav({ activeSection, onSectionChange, sectionAvailability }: MobileTabNavProps) {
  return (
    <nav className="flex border-b border-gray-200 overflow-x-auto -mx-4 px-4" role="tablist" aria-label="Learning support sections">
      {TABS.map((tab) => {
        const hasContent = sectionAvailability[tab.id];
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeSection === tab.id}
            aria-controls={`section-${tab.id}`}
            onClick={() => onSectionChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeSection === tab.id
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.icon}
            {tab.label}
            {hasContent && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
