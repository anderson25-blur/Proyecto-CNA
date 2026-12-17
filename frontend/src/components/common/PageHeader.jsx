export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="relative mb-1 flex flex-col gap-5 overflow-hidden rounded-2xl border border-line bg-white px-5 py-5 shadow-card sm:px-7 sm:py-6 lg:flex-row lg:items-center lg:justify-between">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold to-navy-royal" />
      <div className="min-w-0 pl-1">
        {eyebrow ? (
          <p className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[1.7rem] font-extrabold leading-tight tracking-[-0.04em] text-navy sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">{actions}</div> : null}
    </header>
  );
}
