import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function WeeklyChart({ chart }) {
  const data = (chart || []).map((d) => ({
    name: d.date.slice(5),
    rate: d.rate,
    label: `${d.completed}/${d.scheduled}`,
  }));

  return (
    <div className="card h-64">
      <p className="mb-2 text-sm font-semibold">Weekly consistency</p>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--color-muted)" />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--color-muted)" />
          <Tooltip
            formatter={(value, _name, props) => [
              `${value}% (${props.payload.label})`,
              'Completion',
            ]}
          />
          <Bar dataKey="rate" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
