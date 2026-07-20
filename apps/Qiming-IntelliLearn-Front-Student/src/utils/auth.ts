import type { StudentLoginRes, StudentLoginSession } from '../types/student';

const STUDENT_ACCESS_TOKEN_KEY = 'student_access_token';
const STUDENT_LOGIN_SESSION_KEY = 'student_login_session';

export function getStudentAccessToken() {
  return localStorage.getItem(STUDENT_ACCESS_TOKEN_KEY) ?? '';
}

export function setStudentLoginSession(data: StudentLoginRes) {
  localStorage.setItem(STUDENT_ACCESS_TOKEN_KEY, data.token);
  const session: StudentLoginSession = {
    studentId: data.studentId,
    studentCode: data.studentCode,
    studentName: data.studentName,
    orderId: data.paymentPreview?.orderId ?? data.enrollmentDraft?.orderId,
    signSecret: data.signSecret,
    signSecretExpiresIn: data.signSecretExpiresIn,
    scope: data.scope,
    permissions: data.permissions ?? []
  };
  localStorage.setItem(STUDENT_LOGIN_SESSION_KEY, JSON.stringify(session));
}

export function getStudentLoginSession(): StudentLoginSession | null {
  const raw = localStorage.getItem(STUDENT_LOGIN_SESSION_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as StudentLoginSession;
  } catch {
    clearStudentLoginSession();
    return null;
  }
}

export function clearStudentLoginSession() {
  localStorage.removeItem(STUDENT_ACCESS_TOKEN_KEY);
  localStorage.removeItem(STUDENT_LOGIN_SESSION_KEY);
}

export function hasStudentPermission(permissionCode: string) {
  return getStudentLoginSession()?.permissions.includes(permissionCode) ?? false;
}

export function getStudentDefaultRoute(session = getStudentLoginSession()) {
  if (!session) {
    return '/login';
  }
  if (session.scope === 'PAY_ONLY') {
    return session.orderId ? `/payment?orderId=${session.orderId}` : '/login';
  }
  if (session.scope === 'PROFILE_ONLY') {
    return session.orderId ? `/enrollment?orderId=${session.orderId}` : '/login';
  }
  return '/learning-home';
}
