import { useState } from 'react';
import { Dialog } from '@/core/design-system/components/Dialog/Dialog';
import type { EmergencyReason } from '../api/emergencyService';

const EMERGENCY_REASONS: { value: EmergencyReason; label: string; description: string }[] = [
  { value: 'PLATFORM_FAILURE', label: 'Platform Failure', description: 'Critical system failure affecting session delivery' },
  { value: 'SECURITY_INCIDENT', label: 'Security Incident', description: 'Unauthorized access or data breach detected' },
  { value: 'INCORRECT_SESSION', label: 'Incorrect Session', description: 'Wrong content or configuration deployed' },
  { value: 'INSTITUTIONAL_EMERGENCY', label: 'Institutional Emergency', description: 'Institution-level emergency requiring immediate halt' },
];

interface EmergencyTerminationDialogProps {
  open: boolean;
  onClose: () => void;
  sessionTitle: string;
  onConfirm: (reason: EmergencyReason, note: string) => void;
  confirming: boolean;
}

export function EmergencyTerminationDialog({
  open,
  onClose,
  sessionTitle,
  onConfirm,
  confirming,
}: EmergencyTerminationDialogProps) {
  const [selectedReason, setSelectedReason] = useState<EmergencyReason | null>(null);
  const [note, setNote] = useState('');

  const handleConfirm = () => {
    if (!selectedReason) return;
    onConfirm(selectedReason, note);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="danger"
      title="Emergency Session Termination"
      description={`This will immediately terminate "${sessionTitle}" and disconnect all participants.`}
      confirmLabel={selectedReason ? `Terminate — ${EMERGENCY_REASONS.find((r) => r.value === selectedReason)?.label}` : 'Select a reason'}
      onConfirm={handleConfirm}
      confirming={confirming}
      disabled={!selectedReason}
    >
      <div className="space-y-3">
        <p className="text-body-sm font-medium text-text-primary">Select the reason for termination:</p>
        {EMERGENCY_REASONS.map((reason) => (
          <button
            key={reason.value}
            type="button"
            className={`w-full text-left p-3 rounded-md border transition-colors ${
              selectedReason === reason.value
                ? 'border-feedback-error bg-feedback-error-bg'
                : 'border-border-subtle hover:border-border-default bg-transparent'
            }`}
            onClick={() => setSelectedReason(reason.value)}
            aria-pressed={selectedReason === reason.value}
          >
            <span className="block text-body-sm font-medium text-text-primary">{reason.label}</span>
            <span className="block text-caption text-text-secondary mt-0.5">{reason.description}</span>
          </button>
        ))}
        <div className="pt-2">
          <label htmlFor="emergency-note" className="block text-body-sm font-medium text-text-primary mb-1">
            Additional notes (optional)
          </label>
          <textarea
            id="emergency-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-20 px-3 py-2 bg-canvas border border-border-subtle rounded-md text-body-sm text-text-primary placeholder:text-text-tertiary resize-none focus:outline-none focus:ring-2 focus:ring-border-focus"
            placeholder="Provide context for this termination..."
          />
        </div>
      </div>
    </Dialog>
  );
}
