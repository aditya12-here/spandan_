import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { QuestionForm } from '../components/QuestionForm';
import { questionSchema } from '../validation';
import type { QuestionEditorFormValues } from '../types';

function renderForm(isPreview: boolean) {
  function TestWrapper() {
    const form = useForm<QuestionEditorFormValues>({
      resolver: zodResolver(questionSchema),
      defaultValues: {
        questionText: '',
        questionType: 'MCQ',
        options: ['', '', '', ''],
        correctAnswer: '',
      },
    });
    return (
      <FormProvider {...form}>
        <QuestionForm isPreview={isPreview} />
      </FormProvider>
    );
  }
  return render(<TestWrapper />);
}

describe('QuestionForm', () => {
  it('renders question statement textarea', () => {
    renderForm(false);
    expect(screen.getByLabelText('Question Statement')).toBeInTheDocument();
  });

  it('renders question type selector', () => {
    renderForm(false);
    expect(screen.getByLabelText('Question Type')).toBeInTheDocument();
  });

  it('renders MCQ options when type is MCQ', () => {
    renderForm(false);
    expect(screen.getByPlaceholderText('Option A')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Option D')).toBeInTheDocument();
  });

  it('disables inputs in preview mode', () => {
    renderForm(true);
    expect(screen.getByLabelText('Question Statement')).toBeDisabled();
    expect(screen.getByLabelText('Question Type')).toBeDisabled();
  });
});
