import apiClient from './apiClient';

export async function listar() {
  const { data } = await apiClient.get('/api/admin/usuarios');
  return data;
}

export async function crear(payload) {
  const { data } = await apiClient.post('/api/admin/usuarios', payload);
  return data;
}

export async function actualizar(id, payload) {
  const { data } = await apiClient.put(`/api/admin/usuarios/${id}`, payload);
  return data;
}

export async function eliminar(id) {
  await apiClient.delete(`/api/admin/usuarios/${id}`);
}
