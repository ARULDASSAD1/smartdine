'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { Table, OrderItem } from '@/lib/types';
import { Clock, Users, UtensilsCrossed, CircleUserRound, QrCode } from 'lucide-react';
import { ReservationForm } from './reservation-form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { doc, updateDoc, arrayRemove, arrayUnion, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface TableDetailsDialogProps {
  table: Table | null;
  onClose: () => void;
  onUpdateTable: (table: Table) => void;
}

export function TableDetailsDialog({ table, onClose, onUpdateTable }: TableDetailsDialogProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    if (table) {
      const url = `${window.location.origin}/menu/${table.id}`;
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(url)}`);
    }
  }, [table]);

  if (!table) return null;

  const handleOrderStatusChange = async (orderId: string, status: OrderItem['status']) => {
    if (!table) return;
    const tableRef = doc(db, 'tables', table.id.toString());
    
    // To update an item in an array, we need to fetch the current array,
    // update it in memory, and then write the entire array back.
    const tableDoc = await getDoc(tableRef);
    if (tableDoc.exists()) {
      const tableData = tableDoc.data() as Table;
      const updatedOrders = tableData.orders.map(order => 
        order.id === orderId ? { ...order, status } : order
      );
      await updateDoc(tableRef, { orders: updatedOrders });
      onUpdateTable({ ...table, orders: updatedOrders });
    }
  };
  
  const handleSeatCustomer = async () => {
    if (!table || !table.reservation) return;
    const tableRef = doc(db, 'tables', table.id.toString());
    await updateDoc(tableRef, { status: 'Occupied' });
    onUpdateTable({ ...table, status: 'Occupied' });
  }
  
  const handleClearTable = async () => {
     if (!table) return;
     const tableRef = doc(db, 'tables', table.id.toString());
     await updateDoc(tableRef, {
        status: 'Available',
        reservation: null,
        orders: []
     });
     // No need to call onUpdateTable, listener will catch it.
     onClose(); // Close dialog after clearing
  }


  return (
    <Dialog open={!!table} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[425px] md:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Table {table.id}</DialogTitle>
          <DialogDescription>Manage reservation, orders, and status for this table.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-6">
          <div className="space-y-4 py-4">
            {table.status === 'Available' && !table.reservation && (
                <ReservationForm table={table} onUpdateTable={onUpdateTable} />
            )}

            {table.reservation && (
              <div className="p-4 rounded-lg bg-secondary/50">
                <h3 className="font-semibold mb-2 flex items-center gap-2"><CircleUserRound className="w-5 h-5" /> Reservation Details</h3>
                <p className="flex items-center gap-2"><Users className="w-4 h-4 text-muted-foreground"/> {table.reservation.customerName} - Party of {table.reservation.partySize}</p>
                <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground"/> Scheduled for {table.reservation.time}</p>
                 {table.status === 'Reserved' && (
                    <Button className="mt-4" onClick={handleSeatCustomer}>Seat Customer</Button>
                )}
              </div>
            )}

            <Separator />
            
            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2"><UtensilsCrossed className="w-5 h-5"/> Orders</h3>
              {table.orders && table.orders.length > 0 ? (
                <ul className="space-y-2">
                  {table.orders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between p-2 rounded-md bg-secondary/50">
                      <div>
                        <span className="font-medium">{order.name}</span> (x{order.quantity}) - ${order.price.toFixed(2)}
                      </div>
                      <Select value={order.status} onValueChange={(value) => handleOrderStatusChange(order.id, value as OrderItem['status'])}>
                          <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="Received">Received</SelectItem>
                              <SelectItem value="In Preparation">In Preparation</SelectItem>
                              <SelectItem value="Served">Served</SelectItem>
                          </SelectContent>
                      </Select>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">No orders placed yet.</p>
              )}
            </div>
            
            <Separator />

            <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2"><QrCode className="w-5 h-5"/> Customer QR Code</h3>
                <div className="flex items-center justify-center p-4 bg-secondary/50 rounded-lg">
                  {qrCodeUrl && (
                      <Image
                          src={qrCodeUrl}
                          alt={`QR Code for Table ${table.id}`}
                          width={150}
                          height={150}
                          data-ai-hint="qr code"
                      />
                  )}
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Customers can scan this code to view the menu and order.
                </p>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter className="pt-4 border-t justify-between">
           {table.status !== 'Available' && (
             <Button variant="destructive" onClick={handleClearTable}>Clear and Vacate Table</Button>
           )}
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
