
import { CustomerMenu } from '@/components/customer-menu';
import { notFound } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';


async function getTable(tableId: string) {
    try {
        const tableRef = doc(db, 'tables', tableId);
        const tableDoc = await getDoc(tableRef);
        if (tableDoc.exists()) {
            return { id: tableDoc.id, ...tableDoc.data() };
        }
        return null;
    } catch(e) {
        return null;
    }
}


export default async function MenuPage({ params }: { params: { tableId: string } }) {
  const table = await getTable(params.tableId);

  if (!table) {
    notFound();
  }

  return (
    <div className="flex flex-col h-full bg-background text-foreground">
       <main className="flex-1 p-4 md:p-6">
        <CustomerMenu tableId={params.tableId} />
       </main>
    </div>
  );
}
