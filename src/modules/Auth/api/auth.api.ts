import apiClient from '~/lib/axios';

export type LoginRequest = { Email: string; Password: string };

export type RegisterRequest = {
  Email: string;
  Password: string;
  FullName: string;
  Phone: string;
  Address: string;
  RoleID?: string; // Optional, backend should assign default customer role
};

export type TokenResponse = { AccessToken: string; RefreshToken?: string | null };

export type User = {
  UserID?: string;
  AccountID?: string;
  Email: string;
  FullName: string;
  Phone?: string;
  Address?: string;
};

export async function apiRegister(data: RegisterRequest): Promise<User> {
  const res = await apiClient.post('/api/auth/register', data);
  return res.data as User;
}

export async function apiLogin(payload: LoginRequest): Promise<TokenResponse> {
  const res = await apiClient.post('/api/auth/login', payload);
  return res.data as TokenResponse;
}

export async function apiForgotPassword(email: string): Promise<{ message: string }> {
  const res = await apiClient.post('/auth/forgot-password', { email: email });
  return res.data;
}

export async function apiResetPassword(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await apiClient.post('/auth/reset-password', {
    token: token,
    newPassword: newPassword,
  });
  return res.data;
}

export async function apiRefreshToken(refreshToken: string): Promise<TokenResponse> {
  const res = await apiClient.post('/auth/refresh-token', { refreshToken: refreshToken });
  return res.data as TokenResponse;
}

export async function apiMe(): Promise<User> {
  const res = await apiClient.get('/api/auth/me');
  return res.data as User;
}

export async function apiLogout(): Promise<{ message: string }> {
  const res = await apiClient.post('api/auth/logout');
  return res.data;
}

export async function apiChangePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await apiClient.patch('/auth/change-password', {
    currentPassword: currentPassword,
    newPassword: newPassword,
  });
  return res.data;
}
