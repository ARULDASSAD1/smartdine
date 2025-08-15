import { Header } from '@/components/layout/header';
import { CustomerMenu } from '@/components/customer-menu';

export default function MenuPage({ params }: { params: { tableId: string } }) {
  return (
    <div className="flex flex-col h-full">
       <Header title={`Welcome to Table ${params.tableId}`} />
       <main className="flex-1 p-4 md:p-6">
        <CustomerMenu tableId={params.tableId} />
       </main>
    </div>
  );
}
