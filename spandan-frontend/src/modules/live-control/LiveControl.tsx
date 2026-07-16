import { useState, useCallback } from 'react';
import { useToast } from '@/core/design-system/components/Toast/Toast';
import { ActiveSessionsTable } from './components/ActiveSessionsTable';
import { SessionMonitoringPanel } from './components/SessionMonitoringPanel';
import { PlatformHealthCard } from './components/PlatformHealthCard';
import { EmergencyTerminationDialog } from './components/EmergencyTerminationDialog';
import { BroadcastAnnouncementDialog } from './components/BroadcastAnnouncementDialog';
import { IncidentMonitorTable } from './components/IncidentMonitorTable';
import { AuditLogTable } from './components/AuditLogTable';
import { useActiveSessions } from './hooks/useActiveSessions';
import { useBroadcast } from './hooks/useBroadcast';
import { useEmergencyTermination } from './hooks/useEmergencyTermination';
import type { EmergencyReason } from './api/emergencyService';

export function LiveControl() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const { show: showToast } = useToast();

  const { data: sessions } = useActiveSessions();
  const broadcastMutation = useBroadcast();
  const emergencyMutation = useEmergencyTermination();

  const selectedSession = sessions?.find((s) => s.id === selectedSessionId) ?? null;

  const handleBroadcast = useCallback(
    (message: string, targetAll: boolean) => {
      broadcastMutation.mutate(
        { message, targetAll },
        {
          onSuccess: () => {
            showToast({ title: 'Announcement sent', variant: 'success' });
            setBroadcastOpen(false);
          },
          onError: () => {
            showToast({ title: 'Failed to send announcement', variant: 'error' });
          },
        },
      );
    },
    [broadcastMutation, showToast],
  );

  const handleEmergencyTermination = useCallback(
    (reason: EmergencyReason, note: string) => {
      if (!selectedSessionId) return;
      emergencyMutation.mutate(
        { sessionId: selectedSessionId, reason, note: note || undefined },
        {
          onSuccess: () => {
            showToast({ title: 'Session terminated', variant: 'success' });
            setEmergencyOpen(false);
            setSelectedSessionId(null);
          },
          onError: () => {
            showToast({ title: 'Failed to terminate session', variant: 'error' });
          },
        },
      );
    },
    [selectedSessionId, emergencyMutation, showToast],
  );

  return (
    <main className="p-6 max-w-7xl mx-auto" role="main" aria-label="Live quiz control">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-h2 font-semibold text-text-primary m-0">Live Quiz Control</h1>
          <p className="text-body-sm text-text-secondary mt-1">
            Monitor platform operations and active sessions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setBroadcastOpen(true)}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-brand-primary text-text-inverse text-body-sm font-medium hover:bg-brand-primary-hover transition-colors"
          >
            Broadcast
          </button>
          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            disabled={!selectedSessionId}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-feedback-error text-text-inverse text-body-sm font-medium hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Emergency Termination
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <ActiveSessionsTable
          onSelectSession={setSelectedSessionId}
          selectedSessionId={selectedSessionId}
        />

        {selectedSessionId && (
          <SessionMonitoringPanel sessionId={selectedSessionId} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PlatformHealthCard />
          <IncidentMonitorTable />
        </div>

        <AuditLogTable />
      </div>

      <BroadcastAnnouncementDialog
        open={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        onConfirm={handleBroadcast}
        sending={broadcastMutation.isPending}
        activeSessionCount={sessions?.length ?? 0}
      />

      {selectedSession && (
        <EmergencyTerminationDialog
          open={emergencyOpen}
          onClose={() => setEmergencyOpen(false)}
          sessionTitle={selectedSession.title}
          onConfirm={handleEmergencyTermination}
          confirming={emergencyMutation.isPending}
        />
      )}
    </main>
  );
}

export default LiveControl;
