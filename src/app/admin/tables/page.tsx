import { Header } from '@/components/layout/header';
import { TableManagement } from '@/components/admin/table-management';

export default function TableAdminPage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Table Management" />
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <TableManagement />
      </main>
    </div>
  );
}
