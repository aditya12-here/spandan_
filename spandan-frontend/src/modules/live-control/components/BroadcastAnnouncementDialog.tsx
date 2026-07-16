import { useState } from 'react';
import { Modal } from '@/core/design-system/components/Modal';
import { Button } from '@/core/design-system/components/Button';

interface BroadcastAnnouncementDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (message: string, targetAll: boolean) => void;
  sending: boolean;
  activeSessionCount: number;
}

export function BroadcastAnnouncementDialog({
  open,
  onClose,
  onConfirm,
  sending,
  activeSessionCount,
}: BroadcastAnnouncementDialogProps) {
  const [message, setMessage] = useState('');
  const [targetAll, setTargetAll] = useState(true);

  const handleSend = () => {
    if (!message.trim()) return;
    onConfirm(message.trim(), targetAll);
    setMessage('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Broadcast Announcement"
      description="Send an institutional announcement to all active sessions."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={sending}>Cancel</Button>
          <Button variant="primary" onClick={handleSend} loading={sending} disabled={!message.trim()}>
            Send to {targetAll ? `all ${activeSessionCount} active sessions` : 'selected sessions'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="broadcast-message" className="block text-body-sm font-medium text-text-primary mb-1">
            Announcement message
          </label>
          <textarea
            id="broadcast-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full h-28 px-3 py-2 bg-canvas border border-border-subtle rounded-md text-body-sm text-text-primary placeholder:text-text-tertiary resize-none focus:outline-none focus:ring-2 focus:ring-border-focus"
            placeholder="Type your announcement here..."
            autoFocus
          />
          <span className="text-caption text-text-tertiary mt-1">{message.length} characters</span>
        </div>
        <div>
          <label className="block text-body-sm font-medium text-text-primary mb-2">Target</label>
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 rounded-md border border-border-subtle cursor-pointer hover:bg-subtle transition-colors">
              <input
                type="radio"
                name="broadcast-target"
                checked={targetAll}
                onChange={() => setTargetAll(true)}
                className="h-4 w-4 accent-brand-primary"
              />
              <div>
                <span className="block text-body-sm font-medium text-text-primary">All active sessions</span>
                <span className="block text-caption text-text-secondary">{activeSessionCount} session{activeSessionCount !== 1 ? 's' : ''} currently live</span>
              </div>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-md border border-border-subtle cursor-pointer hover:bg-subtle transition-colors">
              <input
                type="radio"
                name="broadcast-target"
                checked={!targetAll}
                onChange={() => setTargetAll(false)}
                className="h-4 w-4 accent-brand-primary"
              />
              <div>
                <span className="block text-body-sm font-medium text-text-primary">Selected sessions only</span>
                <span className="block text-caption text-text-secondary">Choose from the active sessions list</span>
              </div>
            </label>
          </div>
        </div>
      </div>
    </Modal>
  );
}
