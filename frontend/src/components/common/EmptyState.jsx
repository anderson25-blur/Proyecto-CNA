export default function EmptyState({ title = 'Sin resultados', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400 ring-1 ring-slate-200/70">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-8 w-8" stroke="currentColor" strokeWidth="1.6">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2M8.5 10.8h4.6M10.8 8.5v4.6" strokeLinecap="round" />
        </svg>
      </span>
      <p className="mt-5 font-display text-base font-extrabold tracking-tight text-navy">{title}</p>
      {message ? <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500">{message}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
