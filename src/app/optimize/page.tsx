import { Header } from '@/components/layout/header';
import { OptimizationTool } from '@/components/optimization-tool';

export default function OptimizePage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Table Arrangement Optimizer" />
      <main className="flex-1 p-4 md:p-6">
        <OptimizationTool />
      </main>
    </div>
  );
}
