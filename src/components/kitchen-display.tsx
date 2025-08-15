'use client';

import { useState, useEffect } from 'react';
import { initialTables } from '@/lib/data';
import type { Table, OrderItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Clock } from 'lucide-react';

export default function KitchenDisplay() {
  const [tables, setTables] = useState<Table[]>(initialTables);

  const allOrders = tables
    .flatMap(table => 
      table.orders.map(order => ({ ...order, tableId: table.id, reservation: table.reservation }))
    )
    .filter(order => order.status === 'Received' || order.status === 'In Preparation')
    .sort((a, b) => {
        const statusOrder = { 'Received': 1, 'In Preparation': 2, 'Served': 3 };
        return statusOrder[a.status] - statusOrder[b.status];
    });

  const handleUpdateStatus = (tableId: number, orderId: string, status: OrderItem['status']) => {
    setTables(currentTables => 
      currentTables.map(table => {
        if (table.id === tableId) {
          const updatedOrders = table.orders.map(order => 
            order.id === orderId ? { ...order, status } : order
          );
          return { ...table, orders: updatedOrders };
        }
        return table;
      })
    );
  };
  
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {allOrders.map((order) => (
        <Card key={order.id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Table {order.tableId}</span>
              <span className={`text-sm px-2 py-1 rounded-full ${
                order.status === 'Received' ? 'bg-blue-500/20 text-blue-500' : 'bg-orange-500/20 text-orange-500'
              }`}>
                {order.status}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
             <div className="font-semibold text-lg">{order.name} (x{order.quantity})</div>
             {order.reservation && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{order.reservation.customerName} @ {order.reservation.time}</span>
                </div>
             )}
            <div className="flex gap-2 mt-auto pt-4">
                {order.status === 'Received' && (
                    <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleUpdateStatus(order.tableId, order.id, 'In Preparation')}>
                        Start Preparation
                    </Button>
                )}
                {order.status === 'In Preparation' && (
                    <Button 
                        size="sm" 
                        variant="secondary"
                        className="w-full"
                        onClick={() => handleUpdateStatus(order.tableId, order.id, 'Served')}>
                        Mark as Served
                    </Button>
                )}
            </div>
          </CardContent>
        </Card>
      ))}
       {allOrders.length === 0 && (
        <div className="col-span-full text-center text-muted-foreground py-12">
            <p className="text-lg">No active orders in the kitchen.</p>
        </div>
      )}
    </div>
  );
}
