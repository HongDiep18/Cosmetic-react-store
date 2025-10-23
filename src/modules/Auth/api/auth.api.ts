import apiClient from '~/lib/axios';

<<<<<<< HEAD
export type LoginRequest = { Email: string; Password: string };

export type RegisterRequest = {
  Email: string;
  Password: string;
  FullName: string;
  Phone: string;
  Address: string;
=======
export type LoginRequest = { email: string; password: string };
export type RegisterRequest = {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  address: string;
>>>>>>> 782c123db5bae5f89b739cf555c4b8fe561cb9c5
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
  const res = await apiClient.post('/api/v1/auth/register', data);
  return res.data as User;
}

export async function apiLogin(payload: LoginRequest): Promise<TokenResponse> {
  const res = await apiClient.post('/api/v1/auth/login', payload);
  return res.data as TokenResponse;
}

export async function apiForgotPassword(email: string): Promise<{ message: string }> {
  const res = await apiClient.post('/api/v1/auth/forgot-password', { email: email });
  return res.data;
}

export async function apiResetPassword(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await apiClient.post('/api/v1/auth/reset-password', {
    token: token,
    newPassword: newPassword,
  });
  return res.data;
}

export async function apiRefreshToken(refreshToken: string): Promise<TokenResponse> {
  const res = await apiClient.post('/api/v1/auth/refresh-token', { refreshToken: refreshToken });
  return res.data as TokenResponse;
}

export async function apiMe(): Promise<User> {
  const res = await apiClient.get('/api/v1/auth/me');
  return res.data as User;
}

export async function apiLogout(): Promise<{ message: string }> {
  const res = await apiClient.post('/api/v1/auth/logout');
  return res.data;
}

export async function apiChangePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  const res = await apiClient.patch('/api/v1/auth/change-password', {
    currentPassword: currentPassword,
    newPassword: newPassword,
  });
  return res.data;
}
