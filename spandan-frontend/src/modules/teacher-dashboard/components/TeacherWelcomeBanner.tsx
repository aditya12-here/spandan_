import { useTeacherSession } from '@/modules/teacher';

export function TeacherWelcomeBanner() {
  const { fullName } = useTeacherSession();
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="mb-6">
      <h1 className="text-h2 font-semibold text-text-primary m-0">
        {greeting}{fullName ? `, ${fullName}` : ''}
      </h1>
      <p className="text-body text-text-secondary mt-1 m-0">
        Here is your classroom at a glance.
      </p>
    </div>
  );
}
