interface ConnectionBannerProps {
  isConnected: boolean;
  message?: string;
}

export function ConnectionBanner({ isConnected, message }: ConnectionBannerProps) {
  if (isConnected) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm text-amber-800">
      {message ?? 'Reconnecting to live session...'}
    </div>
  );
}
