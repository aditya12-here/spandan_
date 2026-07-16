import { ArrowLeft, ArrowRight, Send, Loader2 } from 'lucide-react';

interface WizardNavigationProps {
  currentStep: number;
  canProceed: boolean;
  isPublishing: boolean;
  onBack: () => void;
  onNext: () => void;
  onPublish: () => void;
}

export function WizardNavigation({
  currentStep,
  canProceed,
  isPublishing,
  onBack,
  onNext,
  onPublish,
}: WizardNavigationProps) {
  if (currentStep === 4) return null;

  const isLastStep = currentStep === 3;

  return (
    <div className="flex items-center justify-between pt-6 mt-6 border-t">
      {currentStep > 0 ? (
        <button
          onClick={onBack}
          disabled={isPublishing}
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-md border border-input hover:bg-muted disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      ) : (
        <div />
      )}

      {isLastStep ? (
        <button
          onClick={onPublish}
          disabled={!canProceed || isPublishing}
          className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPublishing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {isPublishing ? 'Publishing...' : 'Publish'}
        </button>
      ) : (
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
