import axios from 'axios';
import request from '../utils/request';
import type {
  StudentDailyMomentItem,
  StudentDailyMomentCreateReq,
  StudentDailyMomentCreateRes,
  StudentDailyMomentUploadPresignReq,
  UploadPresignRes
} from '../types/student';

export function getStudentDailyMoments() {
  return request.get<never, StudentDailyMomentItem[]>('/student-api/daily-moments');
}

export function createStudentDailyMomentUploadPresign(data: StudentDailyMomentUploadPresignReq) {
  return request.post<never, UploadPresignRes>('/student-api/daily-moments/upload-presign', data);
}

export function createStudentDailyMoment(data: StudentDailyMomentCreateReq) {
  return request.post<never, StudentDailyMomentCreateRes>('/student-api/daily-moments', data);
}

export async function uploadStudentDailyMomentFile(
  uploadUrl: string,
  file: File,
  headers?: Record<string, string> | null,
  onProgress?: (percent: number) => void
) {
  await axios.put(uploadUrl, file, {
    headers: {
      ...(headers ?? {}),
      'Content-Type': headers?.['Content-Type'] ?? file.type ?? 'application/octet-stream'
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
