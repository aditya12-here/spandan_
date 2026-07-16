import { describe, it, expect } from 'vitest';
import { resolveNotificationPath } from '../utils/deepLink';
import type { TeacherNotificationDTO } from '../types';

describe('resolveNotificationPath', () => {
  it('returns link when provided', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'live-session',
      priority: 'high',
      link: '/custom/path',
    };
    expect(resolveNotificationPath(notification)).toBe('/custom/path');
  });

  it('resolves session source type', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'live-session',
      priority: 'high',
      sourceType: 'session',
      sourceId: 'abc123',
    };
    expect(resolveNotificationPath(notification)).toBe('/teacher/sessions/abc123');
  });

  it('resolves live-session source type', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'live-session',
      priority: 'high',
      sourceType: 'live-session',
      sourceId: 'xyz789',
    };
    expect(resolveNotificationPath(notification)).toBe('/teacher/live-monitoring/xyz789');
  });

  it('resolves intervention source type', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'intervention-reminder',
      priority: 'high',
      sourceType: 'intervention',
      sourceId: 'int1',
    };
    expect(resolveNotificationPath(notification)).toBe('/teacher/interventions');
  });

  it('returns null for unknown source type', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'system',
      priority: 'low',
      sourceType: 'unknown',
      sourceId: 'id1',
    };
    expect(resolveNotificationPath(notification)).toBeNull();
  });

  it('returns null when no source info', () => {
    const notification: TeacherNotificationDTO = {
      id: '1',
      kind: 'info',
      title: 'Test',
      body: 'Body',
      read: false,
      createdAt: '2026-07-14T10:00:00Z',
      category: 'system',
      priority: 'low',
    };
    expect(resolveNotificationPath(notification)).toBeNull();
  });
});