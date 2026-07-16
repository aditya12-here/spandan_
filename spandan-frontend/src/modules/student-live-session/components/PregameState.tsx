interface PregameStateProps {
  fullName?: string;
  sessionId?: string;
}

export function PregameState({ fullName, sessionId }: PregameStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4">
      <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
        <span className="text-2xl">🎯</span>
      </div>
      <h2 className="text-xl font-semibold text-gray-800">
        Welcome{fullName ? `, ${fullName}` : ''}
      </h2>
      <p className="text-gray-500 text-sm text-center max-w-sm">
        You are connected to the live session. Questions will appear here when the instructor starts.
      </p>
      {sessionId && (
        <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Session active
        </div>
      )}
    </div>
  );
}
