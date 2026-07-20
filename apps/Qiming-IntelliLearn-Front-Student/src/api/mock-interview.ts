import request from '../utils/request';
import type { MockInterviewSession } from '../types/student';

export interface CreateMockInterviewSessionReq {
  title?: string;
  interviewRole?: string;
}

export function createMockInterviewSession(payload: CreateMockInterviewSessionReq) {
  return request.post<never, MockInterviewSession>('/student-api/mock-interviews/sessions', payload);
}

export function buildMockInterviewRealtimeUrl(session: MockInterviewSession) {
  const separator = session.realtimeWsUrl.includes('?') ? '&' : '?';
  return `${session.realtimeWsUrl}${separator}token=${encodeURIComponent(session.realtimeToken)}`;
}
