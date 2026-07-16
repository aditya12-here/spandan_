import { useState } from 'react';
import { useAuthStore } from '@/modules/authentication/store';
import { useCreateSessionMutation } from '@/modules/teacher/api';
import { Modal } from '@/core/design-system/components/Modal';
import { Button } from '@/core/design-system/components/Button';
import { Input } from '@/core/design-system/components/Input';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';

interface CreateSessionDialogProps {
  open: boolean;
  onClose: () => void;
}

export function CreateSessionDialog({ open, onClose }: CreateSessionDialogProps) {
  const user = useAuthStore((s) => s.user);
  const mutation = useCreateSessionMutation();
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [startsAt, setStartsAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!title.trim()) { setError('Title is required'); return; }
    if (!startsAt) { setError('Start date/time is required'); return; }
    if (!user?.userId) { setError('User not authenticated'); return; }

    setError(null);
    try {
      await mutation.mutateAsync({
        title: title.trim(),
        courseId: courseId.trim() || 'default',
        teacherId: user.userId,
        startsAt,
        questionCount,
      });
      setTitle('');
      setCourseId('');
      setQuestionCount(10);
      setStartsAt('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create session');
    }
  };

  const handleClose = () => {
    setTitle('');
    setCourseId('');
    setQuestionCount(10);
    setStartsAt('');
    setError(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create Session"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={mutation.isPending}>
            Create Session
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {error && <InlineError message={error} />}

        <Input
          label="Session Title"
          placeholder="e.g. Chapter 5 Review"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Input
          label="Course ID"
          placeholder="e.g. math-101"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
        />

        <Input
          label="Start Date & Time"
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          required
        />

        <Input
          label="Number of Questions"
          type="number"
          min={1}
          max={100}
          value={questionCount}
          onChange={(e) => setQuestionCount(Number(e.target.value))}
        />
      </div>
    </Modal>
  );
}
