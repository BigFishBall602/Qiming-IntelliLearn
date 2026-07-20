export interface StudentPaymentPreview {
  orderId: number;
  orderNo: string;
  studentCode: string;
  studentName: string;
  productName: string;
  receivableAmount: number;
  paymentOrderNo: string;
}

export interface StudentPaymentCashierRes {
  orderId: number;
  orderNo: string;
  paymentOrderId: number;
  paymentOrderNo: string;
  uniqueOrderNo?: string;
  cashierUrl?: string;
}

export interface StudentPaymentReturnStatus {
  action: 'PAYING' | 'PAY_REQUIRED' | 'PROFILE_REQUIRED' | 'LOGIN_SUCCESS';
  studentId?: number;
  studentCode?: string;
  studentName?: string;
  token?: string;
  expiresIn?: number;
  signSecret?: string;
  signSecretExpiresIn?: number;
  scope?: 'FULL' | 'PAY_ONLY' | 'PROFILE_ONLY';
  permissions?: string[];
  paymentPreview?: StudentPaymentPreview;
  enrollmentDraft?: StudentEnrollmentDraft;
  orderId: number;
  orderNo: string;
  orderStatus: string;
  paymentOrderNo?: string;
  paymentStatus?: string;
  message?: string;
}

export interface StudentLoginReq {
  studentCode: string;
  password: string;
}

export interface StudentLoginRes {
  action: 'LOGIN_SUCCESS' | 'PAY_REQUIRED' | 'PROFILE_REQUIRED';
  studentId?: number;
  studentCode?: string;
  studentName?: string;
  token: string;
  expiresIn: number;
  signSecret: string;
  signSecretExpiresIn: number;
  scope: 'FULL' | 'PAY_ONLY' | 'PROFILE_ONLY';
  permissions?: string[];
  paymentPreview?: StudentPaymentPreview;
  enrollmentDraft?: StudentEnrollmentDraft;
}

export interface StudentLoginSession {
  studentId?: number;
  studentCode?: string;
  studentName?: string;
  orderId?: number;
  signSecret: string;
  signSecretExpiresIn: number;
  scope: 'FULL' | 'PAY_ONLY' | 'PROFILE_ONLY';
  permissions: string[];
}

export interface StudentEnrollmentDraft {
  orderId: number;
  orderNo: string;
  studentCode: string;
  studentName: string;
  phone?: string;
  productId: number;
  productName: string;
  studyMode: 'ONLINE' | 'OFFLINE';
  classId?: number;
  classTerm?: number;
  joinTime: string;
}

export interface StudentEnrollmentSubmitReq {
  phone: string;
  password?: string;
  graduationSession: number;
  school: string;
  education: string;
  classId?: number;
  joinTime: string;
}

export interface StudentProfile {
  studentId: number;
  studentCode: string;
  studentName: string;
  phone?: string;
  graduationSession?: number;
  school?: string;
  education?: string;
  studyMode?: 'ONLINE' | 'OFFLINE';
  classId?: number;
  className?: string;
  productId?: number;
  productName?: string;
  joinTime?: string;
}

export interface UploadPresignRes {
  objectKey: string;
  uploadUrl: string;
  fileUrl: string;
  headers?: Record<string, string> | null;
}

export interface StudentDailyMomentUploadPresignReq {
  fileName: string;
  contentType?: string;
}

export interface StudentDailyMomentCreateReq {
  title: string;
  contentText?: string;
  fileUrls?: string[];
  recordTime: string;
}

export type StudentDailyMomentCreateRes = number;

export interface StudentDailyMomentItem {
  id: number;
  title: string;
  contentText?: string;
  fileUrls: string[];
  recordTime: string;
  createTime: string;
}

export interface StudentHomeworkUploadPresignReq {
  fileName: string;
  contentType?: string;
}

export interface StudentHomeworkSubmitReq {
  submitContent?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentType?: string;
}

export interface StudentHomeworkItem {
  id: number;
  title: string;
  description?: string;
  courseName?: string;
  courseContentSnapshot?: string;
  homeworkDate?: string;
  publishDate?: string;
  deadline?: string;
  status: 'PUBLISHED' | 'CLOSED';
  allowResubmit: boolean;
  attachmentName?: string;
  attachmentDownloadUrl?: string;
  answerPublishStatus: 'UNPUBLISHED' | 'PUBLISHED';
  answerAttachmentName?: string;
  answerAttachmentDownloadUrl?: string;
  submissionStatus?: 'SUBMITTED' | 'REVIEWED' | 'RESUBMIT_REQUIRED';
  submitContent?: string;
  submissionAttachmentName?: string;
  submissionAttachmentDownloadUrl?: string;
  submitTime?: string;
  score?: number;
  teacherComment?: string;
  version?: number;
}

export interface StudentHomeworkDetail {
  id: number;
  title: string;
  description?: string;
  classId?: number;
  courseId?: number;
  courseDetailId?: number;
  courseName?: string;
  courseDayNum?: number;
  courseContentSnapshot?: string;
  homeworkDate?: string;
  publishDate?: string;
  deadline?: string;
  status: 'PUBLISHED' | 'CLOSED';
  allowResubmit: boolean;
  attachmentName?: string;
  attachmentUrl?: string;
  attachmentDownloadUrl?: string;
  attachmentType?: string;
  answerPublishStatus: 'UNPUBLISHED' | 'PUBLISHED';
  answerPublishTime?: string;
  answerAttachmentName?: string;
  answerAttachmentUrl?: string;
  answerAttachmentDownloadUrl?: string;
  answerAttachmentType?: string;
  submissionStatus?: 'SUBMITTED' | 'REVIEWED' | 'RESUBMIT_REQUIRED';
  submitContent?: string;
  submissionAttachmentName?: string;
  submissionAttachmentUrl?: string;
  submissionAttachmentDownloadUrl?: string;
  submissionAttachmentType?: string;
  submitTime?: string;
  score?: number;
  teacherComment?: string;
  version?: number;
}

export interface StudentAiChatSession {
  id: number;
  title: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'DELETED';
  messageCount: number;
  lastMessageAt: string;
  summary?: string;
  archiveStatus?: 'NONE' | 'ARCHIVED' | 'EXPIRED';
  createdAt: string;
  updatedAt: string;
}

export interface StudentAiChatMessage {
  id: number;
  sessionId: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  contentType: 'text' | 'markdown';
  tokenCount: number;
  sourceRefsJson?: string;
  modelName?: string;
  finishReason?: 'stop' | 'length' | 'error';
  compressed: boolean;
  createdAt: string;
}

export interface StudentAiChatSendMessageRes {
  userMessage: StudentAiChatMessage;
  assistantMessage: StudentAiChatMessage;
}

export interface StudentAiChatStreamEvent {
  type: 'USER_MESSAGE_SAVED' | 'THINKING' | 'TOKEN' | 'MESSAGE_DONE' | 'DONE' | 'ERROR';
  message?: string;
  data?: StudentAiChatMessage | { delta?: string } | null;
  timestamp: number;
}

export interface MockInterviewSession {
  id: number;
  title: string;
  interviewRole?: string;
  status: 'CREATED' | 'IN_PROGRESS' | 'FINISHED' | 'FAILED';
  volcSessionId: string;
  realtimeWsUrl: string;
  realtimeToken: string;
  realtimeTokenExpiresIn: number;
  realtimeTokenExpiresAt: string;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
}
