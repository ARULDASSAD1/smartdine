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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { menuItems } from '@/lib/data';
import type { Table } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const orderSchema = z.object({
  itemId: z.string().min(1, 'Please select an item.'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
});

interface OrderFormProps {
  table: Table;
  onUpdateTable: (table: Table) => void;
}

export function OrderForm({ table, onUpdateTable }: OrderFormProps) {
    const { toast } = useToast();
    const form = useForm<z.infer<typeof orderSchema>>({
        resolver: zodResolver(orderSchema),
        defaultValues: {
            itemId: '',
            quantity: 1,
        },
    });

  function onSubmit(values: z.infer<typeof orderSchema>) {
    const selectedMenuItem = menuItems.find(item => item.id === values.itemId);
    if (!selectedMenuItem) return;

    const newOrder = {
      id: `ord-${Date.now()}`,
      name: selectedMenuItem.name,
      quantity: values.quantity,
      status: 'Received',
    };

    onUpdateTable({ ...table, orders: [...table.orders, newOrder] });
    toast({
        title: 'Order Added',
        description: `${values.quantity}x ${selectedMenuItem.name} added to Table ${table.id}.`,
    });
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="p-4 border rounded-lg space-y-4">
        <h3 className="font-semibold">Add New Order</h3>
        <FormField
          control={form.control}
          name="itemId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Menu Item</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a food or drink item" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {menuItems.map(item => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantity</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Add to Order</Button>
      </form>
    </Form>
  );
}
