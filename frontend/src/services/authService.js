import apiClient from './apiClient';

export async function login(usuario, password) {
  const { data } = await apiClient.post('/api/auth/login', { usuario, password });
  return data;
}
