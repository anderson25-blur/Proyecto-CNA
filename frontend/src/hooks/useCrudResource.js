import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../services/apiClient';

export function useCrudResource(service, { entidad, toPayload }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [borrar, setBorrar] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await service.listar());
    } catch (error) {
      toast.error(errorMessage(error, `No se pudieron cargar los ${entidad.plural}.`));
    } finally {
      setLoading(false);
    }
  }, [service, entidad.plural]);

  useEffect(() => { cargar(); }, [cargar]);

  async function guardar(event) {
    event?.preventDefault();
    setOcupado(true);
    try {
      const payload = toPayload(form);
      if (form.id) await service.actualizar(form.id, payload);
      else await service.crear(payload);
      toast.success(`${entidad.singular} ${form.id ? 'actualizado' : 'creado'} correctamente.`);
      setForm(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, `No se pudo guardar el ${entidad.singular.toLowerCase()}.`));
    } finally {
      setOcupado(false);
    }
  }

  async function toggleEstado(item, campos) {
    try {
      await service.actualizar(item.id, toPayload({ ...item, ...campos }));
      toast.success(`${entidad.singular} actualizado.`);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo cambiar el estado.'));
    }
  }

  async function eliminar() {
    setOcupado(true);
    try {
      await service.eliminar(borrar.id);
      toast.success(`${entidad.singular} eliminado.`);
      setBorrar(null);
      cargar();
    } catch (error) {
      toast.error(errorMessage(error, `No se pudo eliminar el ${entidad.singular.toLowerCase()}.`));
    } finally {
      setOcupado(false);
    }
  }

  return { items, loading, form, setForm, borrar, setBorrar, ocupado, guardar, eliminar, toggleEstado };
}
