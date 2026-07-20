import axios from 'axios';
import request from '../utils/request';
import type {
  StudentHomeworkDetail,
  StudentHomeworkItem,
  StudentHomeworkSubmitReq,
  StudentHomeworkUploadPresignReq,
  UploadPresignRes
} from '../types/student';

export function getStudentHomeworks() {
  return request.get<never, StudentHomeworkItem[]>('/student-api/homeworks');
}

export function getStudentHomeworkDetail(id: number) {
  return request.get<never, StudentHomeworkDetail>(`/student-api/homeworks/${id}`);
}

export function createStudentHomeworkUploadPresign(data: StudentHomeworkUploadPresignReq) {
  return request.post<never, UploadPresignRes>('/student-api/homeworks/upload-presign', data);
}

export function submitStudentHomework(id: number, data: StudentHomeworkSubmitReq) {
  return request.post<never, number>(`/student-api/homeworks/${id}/submit`, data);
}

export async function uploadStudentHomeworkFile(
  uploadUrl: string,
  file: File,
  headers?: Record<string, string> | null,
  onProgress?: (percent: number) => void
) {
  await axios.put(uploadUrl, file, {
    headers: {
      ...(headers ?? {}),
      'Content-Type': headers?.['Content-Type'] ?? file.type ?? 'text/markdown'
    },
    onUploadProgress(progressEvent) {
      if (!onProgress || !progressEvent.total) {
        return;
      }
      const percent = Math.min(99, Number(((progressEvent.loaded / progressEvent.total) * 100).toFixed(2)));
      onProgress(percent);
    }
  });
}
