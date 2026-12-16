import apiClient from './apiClient';

export async function listar() {
  const { data } = await apiClient.get('/api/admin/convocatorias');
  return data;
}

export async function crear(payload) {
  const { data } = await apiClient.post('/api/admin/convocatorias', payload);
  return data;
}

export async function actualizar(id, payload) {
  const { data } = await apiClient.put(`/api/admin/convocatorias/${id}`, payload);
  return data;
}

export async function eliminar(id) {
  await apiClient.delete(`/api/admin/convocatorias/${id}`);
}
