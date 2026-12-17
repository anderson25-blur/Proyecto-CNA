import EmptyState from './EmptyState';

export default function DataTable({ columns, loading, rows, renderRow, empty, skeletonRows = 4 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_28px_rgba(15,35,55,0.045)]">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-slate-50/90 text-[10px] uppercase tracking-[0.13em] text-slate-500">
            <tr>
              {columns.map((col, index) => (
                <th
                  key={col.label || `acciones-${index}`}
                  scope="col"
                  className={col.align === 'right'
                    ? 'whitespace-nowrap px-5 py-4 text-right font-bold'
                    : 'whitespace-nowrap px-5 py-4 font-bold'}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={`skeleton-${i}`} aria-hidden="true">
                  {columns.map((col, j) => (
                    <td key={col.label || j} className="px-5 py-5">
                      <div className="skeleton h-3.5 w-full max-w-[170px] rounded-md" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length ? rows.map(renderRow) : (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  <EmptyState {...empty} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {!loading && rows.length > 0 ? (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-2.5">
          <span className="text-[11px] font-medium text-slate-400">Registros mostrados</span>
          <span className="font-mono text-xs font-bold text-slate-500">{rows.length}</span>
        </div>
      ) : null}
    </div>
  );
}
