import { useStudentSession } from '@/modules/student/hooks/useStudentSession';
import { ConnectionBanner } from './ConnectionBanner';

interface LiveSessionGuardProps {
  children: React.ReactNode;
  isConnected: boolean;
}

export function LiveSessionGuard({ children, isConnected }: LiveSessionGuardProps) {
  const { isLiveSessionActive, activeSessionId } = useStudentSession();

  if (!isLiveSessionActive || !activeSessionId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-3">
        <p className="text-gray-500 text-sm">No active live session</p>
        <p className="text-xs text-gray-400">Join a session from your courses to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ConnectionBanner isConnected={isConnected} />
      {children}
    </div>
  );
}
