import EmptyState from './EmptyState';

export default function DataTable({ columns, loading, rows, renderRow, empty, skeletonRows = 4 }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-mist text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th key={col.label || 'acciones'} className={col.align === 'right' ? 'px-4 py-3 text-right font-semibold' : 'px-4 py-3 font-semibold'}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col, j) => (
                    <td key={col.label || j} className="px-4 py-4"><div className="skeleton h-4 w-full max-w-[160px]" /></td>
                  ))}
                </tr>
              ))
            ) : rows.length ? rows.map(renderRow) : (
              <tr><td colSpan={columns.length}><EmptyState {...empty} /></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
