'use client';

import { useState } from 'react';
import { TableCard } from './table-card';
import { TableDetailsDialog } from './table-details-dialog';
import { initialTables } from '@/lib/data';
import type { Table } from '@/lib/types';
import { WaitTimePredictor } from './wait-time-predictor';

export default function FloorPlan() {
  const [tables, setTables] = useState<Table[]>(initialTables);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);

  const handleTableSelect = (table: Table) => {
    setSelectedTable(table);
  };

  const handleCloseDialog = () => {
    setSelectedTable(null);
  };

  const updateTable = (updatedTable: Table) => {
    setTables(tables.map(t => t.id === updatedTable.id ? updatedTable : t));
    setSelectedTable(updatedTable);
  };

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
