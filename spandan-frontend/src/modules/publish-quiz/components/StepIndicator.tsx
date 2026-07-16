import { Check } from 'lucide-react';

const STEPS = [
  { label: 'Select Questions', description: 'Choose questions to publish' },
  { label: 'Choose Session', description: 'Pick a live session' },
  { label: 'Arrange Order', description: 'Reorder questions' },
  { label: 'Preview', description: 'Review before publishing' },
  { label: 'Done', description: 'Publication complete' },
];

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Publication wizard steps">
      <ol className="flex items-center w-full">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isUpcoming = index > currentStep;

          return (
            <li
              key={index}
              className={`flex items-center ${index < STEPS.length - 1 ? 'flex-1' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div className="flex items-center">
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${isCompleted ? 'bg-primary text-primary-foreground' : ''}
                    ${isCurrent ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2' : ''}
                    ${isUpcoming ? 'bg-muted text-muted-foreground' : ''}
                  `}
                  role="img"
                  aria-label={isCompleted ? `Step ${index + 1}: completed` : `Step ${index + 1}`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
                </div>
                <div className="ml-2 hidden sm:block">
                  <p className={`text-sm font-medium ${isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.label}
                  </p>
                  <p className="text-xs text-muted-foreground hidden md:block">{step.description}</p>
                </div>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-px mx-4 ${isCompleted ? 'bg-primary' : 'bg-muted'}`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
