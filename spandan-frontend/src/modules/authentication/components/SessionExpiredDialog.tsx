import { useNavigate } from 'react-router-dom';
import { Modal } from '@/core/design-system/components/Modal';
import { Button } from '@/core/design-system/components/Button';
import { useSessionExpiry } from '../hooks/useSessionExpiry';
import { useAuthStore } from '../store';

/**
 * SessionExpiredDialog — soft + hard expiry UX.
 *
 * Mounted globally in AppShell. Appears when:
 *   - soft: 60s before access token `exp` — offers "Stay signed in"
 *   - hard: refresh failed or token revoked — offers "Sign in again"
 */
export function SessionExpiredDialog() {
  const warning = useSessionExpiry();
  const clear = useAuthStore((s) => s.clear);
  const navigate = useNavigate();

  if (!warning) return null;

  const isHard = warning === 'hard';

  return (
    <Modal
      open={true}
      onClose={isHard ? () => {} : () => {}}
      title={isHard ? 'Your session has ended' : 'Your session is about to expire'}
    >
      <p className="text-body-sm text-text-secondary m-0 mb-4">
        {isHard
          ? 'For your security, please sign in again to continue.'
          : 'You will be signed out in less than a minute. Stay signed in?'}
      </p>
      <div className="flex items-center justify-end gap-2">
        {isHard ? (
          <Button
            onClick={() => {
              clear();
              navigate('/login', { replace: true });
            }}
          >
            Sign in again
          </Button>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() => {
                clear();
                navigate('/login', { replace: true });
              }}
            >
              Sign out
            </Button>
            <Button onClick={() => window.location.reload()}>Stay signed in</Button>
          </>
        )}
      </div>
    </Modal>
  );
}