import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosRequestConfig, AxiosError } from 'axios';
import axiosInstance from '../../utils/axios';
import { toastBus } from '../../utils/toast';

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function getLang(): 'vi' | 'en' {
  try {
    const stored = localStorage.getItem('eldercare.language');
    return stored === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

function successMessage(method?: string) {
  const lang = getLang();
  const m = (method || 'POST').toUpperCase();
  if (lang === 'en') {
    if (m === 'DELETE') return 'Deleted successfully.';
    if (m === 'PUT' || m === 'PATCH') return 'Updated successfully.';
    return 'Created successfully.';
  }
  if (m === 'DELETE') return 'Xóa thành công.';
  if (m === 'PUT' || m === 'PATCH') return 'Cập nhật thành công.';
  return 'Tạo mới thành công.';
}

function successSeverity(method?: string): 'success' | 'info' | 'warning' {
  const m = (method || 'POST').toUpperCase();
  if (m === 'DELETE') return 'warning';
  if (m === 'PUT' || m === 'PATCH') return 'info';
  return 'success';
}

function errorMessage(err: AxiosError) {
  const lang = getLang();
  const data = err.response?.data as any;
  const serverMsg = data?.message || data?.error || data?.title;
  if (serverMsg && typeof serverMsg === 'string' && serverMsg.toLowerCase() !== 'error') return serverMsg;
  if (lang === 'en') return 'Something went wrong. Please try again.';
  return 'Có lỗi xảy ra. Vui lòng thử lại.';
}

export const axiosBaseQuery =
  ({ baseUrl }: { baseUrl: string }): BaseQueryFn<{ url: string; method: AxiosRequestConfig['method']; data?: unknown; params?: unknown }, unknown, unknown> =>
  async ({ url, method, data, params }) => {
    try {
      const result = await axiosInstance({ url: baseUrl + url, method, data, params });
      const m = (method || 'GET').toUpperCase();
      if (MUTATION_METHODS.has(m)) {
        toastBus.emit(successMessage(m), successSeverity(m));
      }
      return { data: result.data };
    } catch (axiosError) {
      const err = axiosError as AxiosError;
      toastBus.error(errorMessage(err));
      return { error: { status: err.response?.status, data: err.response?.data } };
    }
  };
