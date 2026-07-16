import { Button } from '@/core/design-system/components/Button';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/core/design-system/components/Card';

interface TranscriptToolbarProps {
  segmentCount: number;
  isGeneratingQuestions: boolean;
  isGeneratingResources: boolean;
  onGenerateQuestions: () => void;
  onGenerateResources: () => void;
  onCopyAll: () => void;
  resourceGenerationEnabled: boolean;
}

export function TranscriptToolbar({
  segmentCount,
  isGeneratingQuestions,
  isGeneratingResources,
  onGenerateQuestions,
  onGenerateResources,
  onCopyAll,
  resourceGenerationEnabled,
}: TranscriptToolbarProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardBody>
        <p className="text-sm text-text-secondary">
          {segmentCount} segment{segmentCount !== 1 ? 's' : ''} in this transcript.
        </p>
      </CardBody>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          onClick={onGenerateQuestions}
          loading={isGeneratingQuestions}
          disabled={isGeneratingQuestions}
        >
          Generate Questions
        </Button>
        {resourceGenerationEnabled && (
          <Button
            variant="outline"
            onClick={onGenerateResources}
            loading={isGeneratingResources}
            disabled={isGeneratingResources}
          >
            Generate Resources
          </Button>
        )}
        <Button variant="outline" onClick={onCopyAll}>
          Copy All
        </Button>
      </CardFooter>
    </Card>
  );
}
