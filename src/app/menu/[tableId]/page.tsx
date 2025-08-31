import { CustomerMenu } from '@/components/customer-menu';

export default async function MenuPage({ params }: { params: { tableId: string } }) {
  return (
    <div className="flex flex-col h-full bg-background text-foreground">
       <main className="flex-1 p-4 md:p-6">
        <CustomerMenu tableId={params.tableId} />
       </main>
    </div>
  );
}
