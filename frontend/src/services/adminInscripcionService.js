import apiClient from './apiClient';

export async function resumen() {
  const { data } = await apiClient.get('/api/admin/dashboard');
  return data;
}

export async function listar(params) {
  const { data } = await apiClient.get('/api/admin/inscripciones', { params });
  return data;
}

export async function detalle(id) {
  const { data } = await apiClient.get(`/api/admin/inscripciones/${id}`);
  return data;
}

export async function actualizar(id, payload) {
  const { data } = await apiClient.put(`/api/admin/inscripciones/${id}`, payload);
  return data;
}

export async function anular(id) {
  const { data } = await apiClient.patch(`/api/admin/inscripciones/${id}/anular`);
  return data;
}

export async function eliminar(id) {
  await apiClient.delete(`/api/admin/inscripciones/${id}`);
}

export async function catalogoProgramas() {
  const { data } = await apiClient.get('/api/admin/catalogos/programas');
  return data;
}

export async function catalogoConvocatorias() {
  const { data } = await apiClient.get('/api/admin/catalogos/convocatorias');
  return data;
}

export async function exportar(params) {
  try {
    const response = await apiClient.get('/api/admin/inscripciones/export', {
      params,
      responseType: 'blob',
    });
    const disposition = response.headers['content-disposition'] || '';
    const match = disposition.match(/filename="([^"]+)"/);
    const filename = match?.[1] || `inscripciones-cna.${params.formato}`;
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      const text = await error.response.data.text();
      try {
        error.response.data = JSON.parse(text);
      } catch {
        error.response.data = { message: 'No se pudo descargar el reporte.' };
      }
    }
    throw error;
  }
}
