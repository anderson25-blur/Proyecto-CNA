import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, School, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { errorMessage } from '../../services/apiClient';
import * as publicApi from '../../services/publicInscripcionService';
import { cn } from '../../utils/cn';

export default function InstitutionAutocomplete({
  selectedInstitution,
  onSelect,
  disabled = false,
  required = false,
  id = 'institucion-educativa',
}) {
  const [query, setQuery] = useState(selectedInstitution?.nombre ?? '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebouncedValue(query.trim(), 250);

  useEffect(() => {
    if (selectedInstitution) {
      setQuery(selectedInstitution.nombre);
      setResults([]);
      setOpen(false);
    }
  }, [selectedInstitution?.id, selectedInstitution?.nombre]);

  useEffect(() => {
    const term = debouncedQuery;
    if (term.length < 2 || (selectedInstitution && term === selectedInstitution.nombre)) {
      setResults([]);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    publicApi.buscarInstituciones(term)
      .then((items) => {
        if (active) {
          setResults(items);
          setOpen(true);
        }
      })
      .catch((error) => {
        if (active) toast.error(errorMessage(error, 'No se pudo consultar el catálogo educativo.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, selectedInstitution?.id, selectedInstitution?.nombre]);

  function changeQuery(value) {
    setQuery(value);
    setResults([]);
    onSelect(null);
    setOpen(value.trim().length >= 2);
  }

  function choose(item) {
    setQuery(item.nombre);
    setResults([]);
    setOpen(false);
    onSelect(item);
  }

  const detail = (item) => [
    item.nivelModalidad,
    item.tipoGestion,
    [item.distrito, item.provincia, item.departamento].filter(Boolean).join(', '),
  ].filter(Boolean).join(' · ');

  return (
    <div className="relative">
      <label htmlFor={id} className="label">Institución educativa de procedencia</label>
      <div className={cn(
        'relative flex items-center rounded-xl border border-line bg-white transition',
        'focus-within:border-navy-royal focus-within:ring-4 focus-within:ring-navy-royal/10',
        disabled && 'bg-slate-50 opacity-70',
      )}>
        <School className="pointer-events-none absolute left-3.5 text-slate-400" size={18} />
        <input
          id={id}
          className="w-full rounded-xl bg-transparent py-3 pl-11 pr-11 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          placeholder="Escribe el nombre, código modular o localidad"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          onFocus={() => query.trim().length >= 2 && !selectedInstitution && setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          autoComplete="off"
          disabled={disabled}
          aria-autocomplete="list"
          aria-expanded={open && results.length > 0}
          aria-controls={`${id}-results`}
          required={required && !selectedInstitution}
        />
        {loading ? (
          <Loader2 className="pointer-events-none absolute right-3.5 animate-spin text-navy-royal" size={18} />
        ) : selectedInstitution ? (
          <CheckCircle2 className="pointer-events-none absolute right-3.5 text-emerald-600" size={18} />
        ) : (
          <Search className="pointer-events-none absolute right-3.5 text-slate-400" size={17} />
        )}
      </div>

      {open && results.length > 0 ? (
        <ul
          id={`${id}-results`}
          role="listbox"
          className="absolute z-40 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl"
        >
          {results.map((item) => (
            <li key={item.id} role="option" aria-selected="false">
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2.5 text-left transition hover:bg-navy/5 focus:bg-navy/5 focus:outline-none"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(item)}
              >
                <span className="block text-sm font-semibold text-navy">{item.nombre}</span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">{detail(item) || 'Servicio educativo registrado en ESCALE'}</span>
                <span className="mt-1 block font-mono text-[10px] text-slate-400">Código modular: {item.codigoModular} · Local: {item.codigoLocal}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {!selectedInstitution && query.trim().length >= 2 && !loading && results.length === 0 ? (
        <p className="mt-1.5 text-xs text-slate-500">No se encontraron coincidencias. Prueba con otra parte del nombre o el código modular.</p>
      ) : null}

      {selectedInstitution ? (
        <p className="mt-1.5 text-xs font-medium text-emerald-700">
          Institución seleccionada: {selectedInstitution.nombre}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-slate-500">Escribe al menos dos caracteres y selecciona una opción del catálogo oficial.</p>
      )}
    </div>
  );
}
