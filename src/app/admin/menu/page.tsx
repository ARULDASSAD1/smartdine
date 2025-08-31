import { Header } from '@/components/layout/header';
import { MenuManagement } from '@/components/admin/menu-management';

export default function MenuAdminPage() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Menu Management" />
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <MenuManagement />
      </main>
    </div>
  );
}
