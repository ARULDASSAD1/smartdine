import { Header } from '@/components/layout/header';
import AnalyticsDashboard from '@/components/analytics-dashboard';

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Analytics Dashboard" />
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <AnalyticsDashboard />
      </main>
    </div>
  );
}
