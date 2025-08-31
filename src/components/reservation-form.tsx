'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Table } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const reservationSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters.'),
  partySize: z.coerce.number().min(1, 'Party size must be at least 1.'),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM).'),
});

interface ReservationFormProps {
  table: Table;
  onUpdateTable: (table: Table) => void;
}

export function ReservationForm({ table, onUpdateTable }: ReservationFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof reservationSchema>>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      customerName: '',
      partySize: table.capacity,
      time: '',
    },
  });

  async function onSubmit(values: z.infer<typeof reservationSchema>) {
    if (values.partySize > table.capacity) {
        form.setError('partySize', {
            type: 'manual',
            message: `Party size cannot exceed table capacity of ${table.capacity}.`
        });
        return;
    }
    const newReservation = {
      id: `res-${Date.now()}`,
      ...values
    };
    
    const tableRef = doc(db, 'tables', table.id.toString());
    try {
        await updateDoc(tableRef, {
            status: 'Reserved',
            reservation: newReservation
        });
        onUpdateTable({ ...table, status: 'Reserved', reservation: newReservation });
        toast({
          title: 'Reservation Created',
          description: `${values.customerName}'s table for ${values.partySize} has been booked.`,
        });
    } catch (error) {
        console.error("Failed to create reservation: ", error);
        toast({
            title: 'Error',
            description: 'Could not create reservation.',
            variant: 'destructive',
        });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <h3 className="font-semibold">Add Reservation</h3>
        <FormField
          control={form.control}
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="partySize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Party Size</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Time</FormLabel>
                  <FormControl>
                    <Input placeholder="19:30" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        <Button type="submit">Add Reservation</Button>
      </form>
    </Form>
  );
}
