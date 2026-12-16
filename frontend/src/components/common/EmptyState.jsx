export default function EmptyState({ title = 'Sin resultados', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <img src="/images/empty-state.svg" alt="" className="h-32 w-auto" />
      <p className="mt-4 font-display text-lg font-semibold text-navy">{title}</p>
      {message ? <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
