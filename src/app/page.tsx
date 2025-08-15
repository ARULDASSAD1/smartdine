import { Header } from '@/components/layout/header';
import FloorPlan from '@/components/floor-plan';

export default function Home() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Floor Plan" />
      <main className="flex-1 p-4 md:p-6">
        <FloorPlan />
      </main>
    </div>
  );
}
