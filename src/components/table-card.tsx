'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Table } from '@/lib/types';
import { Users, Bookmark, CircleUserRound } from 'lucide-react';

interface TableCardProps {
  table: Table;
  onSelect: (table: Table) => void;
}

const statusStyles = {
  Available: 'border-green-500 hover:bg-green-500/10',
  Occupied: 'border-red-500 bg-red-500/10 hover:bg-red-500/20',
  Reserved: 'border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20',
};

const statusIcon = {
  Available: <span className="text-green-500">Available</span>,
  Occupied: <span className="text-red-500">Occupied</span>,
  Reserved: <span className="text-yellow-500">Reserved</span>,
};

export function TableCard({ table, onSelect }: TableCardProps) {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200 shadow-md hover:shadow-accent/50 border-2',
        statusStyles[table.status]
      )}
      onClick={() => onSelect(table)}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-lg font-bold">Table {table.tableId}</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{table.capacity}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm font-medium">{statusIcon[table.status]}</div>
        {table.reservation && (
          <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            {table.status === 'Occupied' ? <CircleUserRound className="w-3 h-3"/> : <Bookmark className="w-3 h-3" />}
            <span>
              {table.reservation.customerName} ({table.reservation.partySize}) @ {table.reservation.time}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
