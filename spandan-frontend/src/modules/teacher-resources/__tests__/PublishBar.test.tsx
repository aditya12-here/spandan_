import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PublishBar } from '../components/PublishBar';

describe('PublishBar', () => {
  it('renders publish counts', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('(5 total)')).toBeTruthy();
  });

  it('renders Publish All button', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    expect(screen.getByText('Publish All')).toBeTruthy();
  });

  it('renders Unpublish All button', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    expect(screen.getByText('Unpublish All')).toBeTruthy();
  });

  it('disables Publish All when no drafts', () => {
    render(
      <PublishBar sessionId="sess-1" total={3} published={3} draft={0} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    expect(screen.getByText('Publish All')).toBeDisabled();
  });

  it('disables Unpublish All when no published', () => {
    render(
      <PublishBar sessionId="sess-1" total={3} published={0} draft={3} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    expect(screen.getByText('Unpublish All')).toBeDisabled();
  });

  it('shows confirmation text on first Publish All click', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    fireEvent.click(screen.getByText('Publish All'));
    expect(screen.getByText('Publish all 2 drafts?')).toBeTruthy();
  });

  it('shows confirmation text on first Unpublish All click', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    fireEvent.click(screen.getByText('Unpublish All'));
    expect(screen.getByText('Unpublish all 3 resources?')).toBeTruthy();
  });

  it('calls onPublishAll after confirmation', () => {
    const onPublishAll = vi.fn().mockResolvedValue(undefined);
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={onPublishAll} onUnpublishAll={vi.fn()} />,
    );
    fireEvent.click(screen.getByText('Publish All'));
    fireEvent.click(screen.getByText('Publish All'));
    expect(onPublishAll).toHaveBeenCalledWith('sess-1');
  });

  it('hides confirmation on Cancel click', () => {
    render(
      <PublishBar sessionId="sess-1" total={5} published={3} draft={2} onPublishAll={vi.fn()} onUnpublishAll={vi.fn()} />,
    );
    fireEvent.click(screen.getByText('Publish All'));
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.queryByText('Publish all 2 drafts?')).toBeNull();
  });
});
