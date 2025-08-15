import { Header } from '@/components/layout/header';
import KitchenDisplay from '@/components/kitchen-display';

export default function KitchenPage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Kitchen Display" />
      <main className="flex-1 p-4 md:p-6">
        <KitchenDisplay />
      </main>
    </div>
  );
}
