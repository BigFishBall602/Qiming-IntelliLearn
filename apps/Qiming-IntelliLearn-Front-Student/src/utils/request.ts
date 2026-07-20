import axios from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '../types/common';
import { clearStudentLoginSession, getStudentAccessToken } from './auth';
import { appendSignHeaders, serializeParams } from './signature';

function resolveApiBaseURL() {
  const envBaseURL = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envBaseURL) {
    return envBaseURL;
  }
  return import.meta.env.DEV ? 'http://127.0.0.1:8080/qiming-intellilearn-admin' : '';
}

const request = axios.create({
  baseURL: resolveApiBaseURL(),
  timeout: 10000,
  paramsSerializer: {
    serialize: serializeParams
  }
});

function isPublicStudentApi(config: any) {
  const rawUrl = config?.url ?? '';
  return rawUrl.startsWith('/student-api/public/');
}

request.interceptors.request.use(async (config) => {
  if (isPublicStudentApi(config)) {
    return config;
  }
  const token = getStudentAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    await appendSignHeaders(config);
  }
  return config;
});

request.interceptors.response.use(
  ((response: any) => {
    const data = response.data as ApiResponse<unknown>;
    if (data.code !== 200) {
      if (data.code === 401) {
        clearStudentLoginSession();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message || 'Request Error'));
    }
    return data.data;
  }) as any,
  (error) => {
    if (error?.response?.status === 401) {
      clearStudentLoginSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    message.error(error?.response?.data?.message || error.message || '网络异常');
    return Promise.reject(error);
  }
);

export default request;
