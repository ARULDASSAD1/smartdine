'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, getDocs, doc, setDoc } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Table } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Users } from 'lucide-react';

const tableSchema = z.object({
  capacity: z.coerce.number().min(1, 'Capacity must be at least 1.'),
});

export function TableManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof tableSchema>>({
    resolver: zodResolver(tableSchema),
    defaultValues: {
      capacity: 2,
    },
  });

  useEffect(() => {
    const q = query(collection(db, "tables"), orderBy("tableId"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const items: Table[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Table);
      });
      setTables(items);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching tables: ", error);
      toast({
        title: 'Error',
        description: 'Could not fetch tables.',
        variant: 'destructive',
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  async function getNextTableId() {
    const tablesCollection = collection(db, "tables");
    const q = query(tablesCollection, orderBy("tableId", "desc"));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      return 1;
    }
    const lastTable = querySnapshot.docs[0].data();
    return (lastTable.tableId || 0) + 1;
  }

  async function onSubmit(values: z.infer<typeof tableSchema>) {
    try {
        const nextId = await getNextTableId();
        // Use Firestore's auto-generated ID for the document ID
        const newTableRef = doc(collection(db, "tables"));

        await setDoc(newTableRef, {
            tableId: nextId,
            capacity: values.capacity,
            status: 'Available',
            orders: [],
            reservation: null,
        });
      toast({
        title: 'Success!',
        description: `Table #${nextId} with capacity ${values.capacity} has been added.`,
      });
      form.reset();
    } catch (error) {
      console.error("Error adding document: ", error);
      toast({
        title: 'Error',
        description: 'Could not add table.',
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Add New Table</CardTitle>
            <CardDescription>Fill out the form to add a new table to your floor plan.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacity (Number of Seats)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : 'Add Table'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Current Tables</CardTitle>
            <CardDescription>Here are all the tables currently in your restaurant.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin" /></div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {tables.length > 0 ? (
                  tables.map(table => (
                    <div key={table.id} className="flex flex-col items-center justify-center gap-2 p-4 rounded-md border text-center bg-secondary">
                      <h4 className="font-semibold">Table {table.tableId}</h4>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{table.capacity} Seats</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-center text-muted-foreground py-8">No tables yet. Add one using the form!</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
