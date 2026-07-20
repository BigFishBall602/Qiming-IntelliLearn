import request from '../utils/request';
import type { StudentAiChatMessage, StudentAiChatSendMessageRes, StudentAiChatSession, StudentAiChatStreamEvent } from '../types/student';
import { getStudentAccessToken } from '../utils/auth';
import { buildStudentSignHeaders } from '../utils/signature';

export function createAiChatSession(title?: string) {
  return request.post<never, StudentAiChatSession>('/student-api/ai-chat/sessions', { title });
}

export function getAiChatSessions() {
  return request.get<never, StudentAiChatSession[]>('/student-api/ai-chat/sessions');
}

export function getAiChatMessages(sessionId: number) {
  return request.get<never, StudentAiChatMessage[]>(`/student-api/ai-chat/sessions/${sessionId}/messages`);
}

export function sendAiChatMessage(sessionId: number, content: string) {
  return request.post<never, StudentAiChatSendMessageRes>(`/student-api/ai-chat/sessions/${sessionId}/messages`, { content });
}

export function deleteAiChatSession(sessionId: number) {
  return request.delete<never, void>(`/student-api/ai-chat/sessions/${sessionId}`);
}

export async function streamAiChatMessage(
  sessionId: number,
  content: string,
  onEvent: (event: StudentAiChatStreamEvent) => void
) {
  const path = `/student-api/ai-chat/sessions/${sessionId}/messages/stream`;
  const url = `${resolveApiBaseURL()}${path}`;
  const payload = { content };
  const signHeaders = await buildStudentSignHeaders('POST', path, payload, 'application/json');
  const token = getStudentAccessToken();
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'text/event-stream',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...signHeaders
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `请求失败：${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop() ?? '';
    parts.forEach((part) => {
      const event = parseSseEvent(part);
      if (event) {
        onEvent(event);
      }
    });
  }

  const tail = parseSseEvent(buffer);
  if (tail) {
    onEvent(tail);
  }
}

function parseSseEvent(block: string): StudentAiChatStreamEvent | null {
  const dataLines = block
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart());
  if (!dataLines.length) {
    return null;
  }
  try {
    return JSON.parse(dataLines.join('\n')) as StudentAiChatStreamEvent;
  } catch {
    return null;
  }
}

function resolveApiBaseURL() {
  const envBaseURL = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envBaseURL) {
    return envBaseURL;
  }
  return import.meta.env.DEV ? 'http://127.0.0.1:8080/qiming-intellilearn-admin' : '';
}
