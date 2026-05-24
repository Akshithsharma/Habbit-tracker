export default function Heatmap({ data }) {
  if (!data?.length) return null;

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="card">
      <p className="mb-3 text-sm font-semibold">Activity (12 weeks)</p>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1">
        {data.map((cell) => {
          const intensity = cell.count / max;
          return (
            <div
              key={cell.date}
              title={`${cell.date}: ${cell.count} completions`}
              className="h-3 w-3 shrink-0 rounded-sm"
              style={{
                backgroundColor:
                  cell.count === 0
                    ? 'var(--color-surface)'
                    : `color-mix(in srgb, var(--color-accent) ${Math.max(20, intensity * 100)}%, transparent)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
