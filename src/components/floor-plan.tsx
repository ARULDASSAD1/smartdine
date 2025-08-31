'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { TableCard } from './table-card';
import { TableDetailsDialog } from './table-details-dialog';
import type { Table } from '@/lib/types';
import { WaitTimePredictor } from './wait-time-predictor';
import { Loader2 } from 'lucide-react';

export default function FloorPlan() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);

  useEffect(() => {
    const q = query(collection(db, "tables"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const tablesData: Table[] = [];
      querySnapshot.forEach((doc) => {
        tablesData.push({ id: parseInt(doc.id), ...doc.data() } as Table);
      });
      // Ensure tables are sorted by ID for consistent order
      tablesData.sort((a, b) => a.id - b.id);
      setTables(tablesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleTableSelect = (table: Table) => {
    setSelectedTable(table);
  };

  const handleCloseDialog = () => {
    setSelectedTable(null);
  };

  const updateTable = (updatedTable: Table) => {
    // This function will now be primarily handled by Firestore listeners.
    // We might still use it for optimistic updates if needed, but for now,
    // we'll just update the local state to reflect changes immediately
    // in the dialog before Firestore pushes the update.
    setTables(tables.map(t => t.id === updatedTable.id ? updatedTable : t));
    setSelectedTable(updatedTable);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12 animate-spin" /></div>
  }

  return (
    <>
      <div className="mb-6">
        <WaitTimePredictor tables={tables} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        {tables.map((table) => (
          <TableCard key={table.id} table={table} onSelect={handleTableSelect} />
        ))}
      </div>
      <TableDetailsDialog
        table={selectedTable}
        onClose={handleCloseDialog}
        onUpdateTable={updateTable}
      />
    </>
  );
}
