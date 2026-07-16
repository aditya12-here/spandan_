import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/api/queryKeys';
import { liveMonitoringService } from './liveMonitoringService';

export function useLiveSessionState(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionId
      ? queryKeys.liveMonitoring.session(sessionId)
      : ['live-monitoring', 'session', 'disabled'],
    queryFn: ({ signal }) => liveMonitoringService.getSessionState(sessionId as string, signal),
    enabled: !!sessionId,
    staleTime: 10_000,
  });
}

export function useAttendanceSnapshot(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionId
      ? queryKeys.liveMonitoring.attendance(sessionId)
      : ['live-monitoring', 'attendance', 'disabled'],
    queryFn: ({ signal }) => liveMonitoringService.getAttendance(sessionId as string, signal),
    enabled: !!sessionId,
    staleTime: 10_000,
  });
}

export function useLeaderboardSnapshot(sessionId: string | undefined) {
  return useQuery({
    queryKey: sessionId
      ? queryKeys.liveMonitoring.leaderboard(sessionId)
      : ['live-monitoring', 'leaderboard', 'disabled'],
    queryFn: ({ signal }) => liveMonitoringService.getLeaderboard(sessionId as string, signal),
    enabled: !!sessionId,
    staleTime: 10_000,
  });
}
