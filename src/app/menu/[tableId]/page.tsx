import { Header } from '@/components/layout/header';
import { CustomerMenu } from '@/components/customer-menu';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Table } from '@/lib/types';


async function getTableData(docId: string) {
  const tableRef = doc(db, 'tables', docId);
  const tableDoc = await getDoc(tableRef);
  if (tableDoc.exists()) {
    return { id: tableDoc.id, ...tableDoc.data() } as Table;
  }
  return null;
}


export default async function MenuPage({ params }: { params: { tableId: string } }) {
  const table = await getTableData(params.tableId);
  const title = table ? `Welcome to Table ${table.tableId}` : 'Menu';

  return (
    <div className="flex flex-col h-full">
       <Header title={title} />
       <main className="flex-1 p-4 md:p-6">
        <CustomerMenu tableId={params.tableId} />
       </main>
    </div>
  );
}
