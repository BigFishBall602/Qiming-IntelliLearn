import request from '../utils/request';
import type {
  StudentEnrollmentDraft,
  StudentEnrollmentSubmitReq,
  StudentLoginReq,
  StudentLoginRes,
  StudentPaymentCashierRes,
  StudentPaymentPreview,
  StudentProfile,
  StudentPaymentReturnStatus
} from '../types/student';

export function loginStudent(data: StudentLoginReq) {
  return request.post<never, StudentLoginRes>('/student-api/auth/login', data);
}

export function getPaymentPreview(orderId: number) {
  return request.get<never, StudentPaymentPreview>(`/student-api/orders/${orderId}/payment-preview`);
}

export function createCashierUnifiedOrder(orderId: number, paymentOrderNo: string) {
  return request.post<never, StudentPaymentCashierRes>(`/student-api/orders/${orderId}/cashier-unified-order`, {
    paymentOrderNo
  });
}

export function getPaymentReturnStatus(orderId: number) {
  return request.get<never, StudentPaymentReturnStatus>(`/student-api/orders/${orderId}/payment-return-status`);
}

export function getPublicPaymentReturnStatus(orderId: number, paymentOrderNo: string) {
  return request.get<never, StudentPaymentReturnStatus>(`/student-api/public/orders/${orderId}/payment-return-status`, {
    params: { paymentOrderNo }
  });
}

export function getEnrollmentDraft(orderId: number) {
  return request.get<never, StudentEnrollmentDraft>(`/student-api/orders/${orderId}/enrollment-draft`);
}

export function submitEnrollment(orderId: number, data: StudentEnrollmentSubmitReq) {
  return request.post<never, StudentLoginRes>(`/student-api/orders/${orderId}/enrollment`, data);
}

export function getStudentProfile() {
  return request.get<never, StudentProfile>('/student-api/profile');
}
