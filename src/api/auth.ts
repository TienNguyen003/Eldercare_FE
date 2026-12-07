import { api, apiData, jsonBody, storage } from './client';
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  TwoFactorDisableRequest,
  TwoFactorEnableRequest,
  TwoFactorSetup,
  TwoFactorVerifyRequest,
  User,
} from '../types/eldercare';

export async function login(body: LoginRequest): Promise<AuthResponse> {
  return apiData<AuthResponse>('/api/v1/auth/login', jsonBody(body));
}

export async function register(body: RegisterRequest): Promise<User> {
  return apiData<User>('/api/v1/auth/register', jsonBody(body));
}

export async function refresh(refreshToken: string): Promise<AuthResponse> {
  return apiData<AuthResponse>('/api/v1/auth/refresh', jsonBody({ refreshToken }));
}

export async function forgotPassword(body: ForgotPasswordRequest): Promise<null> {
  return apiData<null>('/api/v1/auth/forgot-password', jsonBody(body));
}

export async function resetPassword(body: ResetPasswordRequest): Promise<null> {
  return apiData<null>('/api/v1/auth/reset-password', jsonBody(body));
}

export async function enableTwoFactor(body: TwoFactorEnableRequest): Promise<TwoFactorSetup> {
  return apiData<TwoFactorSetup>('/api/v1/auth/2fa/enable', jsonBody(body));
}

export async function verifyTwoFactor(body: TwoFactorVerifyRequest): Promise<AuthResponse> {
  return apiData<AuthResponse>('/api/v1/auth/2fa/verify', jsonBody(body));
}

export async function disableTwoFactor(body: TwoFactorDisableRequest): Promise<null> {
  return apiData<null>('/api/v1/auth/2fa/disable', jsonBody(body));
}

export async function logout(refreshToken?: string | null): Promise<void> {
  try {
    await api('/api/v1/auth/logout', {
      method: 'POST',
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    });
  } finally {
    storage.clear();
  }
}

export async function me(): Promise<User> {
  return apiData<User>('/api/v1/auth/me', { method: 'GET' });
}
