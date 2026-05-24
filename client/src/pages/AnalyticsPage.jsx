import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import Heatmap from '../components/Heatmap';
import WeeklyChart from '../components/WeeklyChart';

export default function AnalyticsPage() {
  const { data: weekly } = useQuery({
    queryKey: ['weekly'],
    queryFn: () => api.get('/api/analytics/weekly').then((r) => r.data),
  });

  const { data: heatmap } = useQuery({
    queryKey: ['heatmap'],
    queryFn: () => api.get('/api/analytics/heatmap').then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <p className="text-sm text-[var(--color-muted)]">
        Rule-based insights — no AI required. Your data stays yours.
      </p>
      <WeeklyChart chart={weekly?.chart} />
      <Heatmap data={heatmap?.heatmap} />
    </div>
  );
}
