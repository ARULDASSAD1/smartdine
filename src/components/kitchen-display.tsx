'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, doc, updateDoc, getDoc, orderBy } from 'firebase/firestore';
import type { Table, OrderItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Loader2 } from 'lucide-react';

interface KitchenOrder extends OrderItem {
  tableId: number;
  tableDocId: string;
  reservationName?: string;
  orderId: string;
}

export default function KitchenDisplay() {
  const [allOrders, setAllOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "tables"), orderBy("tableId"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      let orders: KitchenOrder[] = [];
      querySnapshot.forEach((tableDoc) => {
        const table = { id: tableDoc.id, ...tableDoc.data() } as Table;
        if (table.orders && Array.isArray(table.orders)) {
            table.orders.forEach(order => {
            if (order.status === 'Received' || order.status === 'In Preparation') {
                orders.push({
                ...order,
                orderId: order.id,
                tableId: table.tableId,
                tableDocId: table.id,
                reservationName: table.reservation?.customerName,
                });
            }
            });
        }
      });
      orders.sort((a, b) => {
          const statusOrder = { 'Received': 1, 'In Preparation': 2 };
          return statusOrder[a.status] - statusOrder[b.status];
      });
      setAllOrders(orders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (tableDocId: string, orderId: string, newStatus: OrderItem['status']) => {
     const tableRef = doc(db, 'tables', tableDocId);
     
     try {
        const tableDoc = await getDoc(tableRef);
        if (tableDoc.exists()) {
            const tableData = tableDoc.data() as Table;
            const updatedOrders = tableData.orders.map(order => 
                order.id === orderId ? { ...order, status: newStatus } : order
            );
            await updateDoc(tableRef, { orders: updatedOrders });
        }
     } catch (error) {
       console.error("Error updating order status: ", error);
     }
  };
  
  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12 animate-spin" /></div>
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {allOrders.map((order) => (
        <Card key={`${order.tableDocId}-${order.orderId}`} className="flex flex-col">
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
             {order.reservationName && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{order.reservationName}</span>
                </div>
             )}
            <div className="flex gap-2 mt-auto pt-4">
                {order.status === 'Received' && (
                    <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleUpdateStatus(order.tableDocId, order.orderId, 'In Preparation')}>
                        Start Preparation
                    </Button>
                )}
                {order.status === 'In Preparation' && (
                    <Button 
                        size="sm" 
                        variant="secondary"
                        className="w-full"
                        onClick={() => handleUpdateStatus(order.tableDocId, order.orderId, 'Served')}>
                        Mark as Served
                    </Button>
                )}
            </div>
          </CardContent>
        </Card>
      ))}
       {allOrders.length === 0 && !loading && (
        <div className="col-span-full text-center text-muted-foreground py-12">
            <p className="text-lg">No active orders in the kitchen.</p>
        </div>
      )}
    </div>
  );
}
