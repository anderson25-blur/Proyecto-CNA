import apiClient from './apiClient';

export async function listar() {
  const { data } = await apiClient.get('/api/admin/programas');
  return data;
}

export async function crear(payload) {
  const { data } = await apiClient.post('/api/admin/programas', payload);
  return data;
}

export async function actualizar(id, payload) {
  const { data } = await apiClient.put(`/api/admin/programas/${id}`, payload);
  return data;
}

export async function eliminar(id) {
  await apiClient.delete(`/api/admin/programas/${id}`);
}
