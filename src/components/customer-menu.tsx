
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, updateDoc, getDocs, onSnapshot } from 'firebase/firestore';
import type { MenuItem, OrderItem, Table } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { MinusCircle, PlusCircle, ShoppingCart, Loader2, Soup } from 'lucide-react';
import Image from 'next/image';

interface CustomerMenuProps {
    tableId: string;
}

type CartItem = {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
}

export function CustomerMenu({ tableId }: CustomerMenuProps) {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [tableData, setTableData] = useState<Table | null>(null);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<CartItem[]>([]);
    const { toast } = useToast();

    useEffect(() => {
        async function fetchMenuItems() {
            try {
                const querySnapshot = await getDocs(collection(db, "menuItems"));
                const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MenuItem[];
                setMenuItems(items);
            } catch (error) {
                console.error("Error fetching menu items: ", error);
                toast({
                    title: 'Error',
                    description: 'Could not load the menu.',
                    variant: 'destructive',
                });
            } finally {
                setLoading(false);
            }
        }
        fetchMenuItems();

        const tableRef = doc(db, 'tables', tableId);
        const unsubscribe = onSnapshot(tableRef, (doc) => {
            if (doc.exists()) {
                setTableData({ id: doc.id, ...doc.data() } as Table);
            } else {
                toast({
                    title: 'Error',
                    description: 'Could not find table data.',
                    variant: 'destructive',
                });
            }
        });
        
        return () => unsubscribe();

    }, [tableId, toast]);

    const addToCart = (item: MenuItem) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(cartItem => cartItem.menuItemId === item.id);
            if (existingItem) {
                return currentCart.map(cartItem => cartItem.menuItemId === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem);
            }
            return [...currentCart, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
        });
    };

    const removeFromCart = (itemId: string) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(item => item.menuItemId === itemId);
            if (existingItem && existingItem.quantity > 1) {
                return currentCart.map(item => item.menuItemId === itemId ? { ...item, quantity: item.quantity - 1 } : item);
            }
            return currentCart.filter(item => item.menuItemId !== itemId);
        });
    };

    const getCartItemQuantity = (itemId: string) => {
        return cart.find(item => item.menuItemId === itemId)?.quantity || 0;
    }

    const handlePlaceOrder = async () => {
       try {
         const tableRef = doc(db, 'tables', tableId);
         
         if (!tableData) {
             throw new Error("Table data not found!");
         }

         const existingOrders = tableData.orders || [];

         const newOrderItems: OrderItem[] = cart.map(item => ({
            id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            name: item.name,
            quantity: item.quantity,
            status: 'Received',
            price: item.price,
         }));

         await updateDoc(tableRef, {
             orders: [...existingOrders, ...newOrderItems],
             status: 'Occupied' // Also mark table as occupied when an order is placed
         });
 
         toast({
             title: 'Order Sent!',
             description: 'Your order has been sent to the kitchen. You can track its status here.',
         });
         setCart([]);
       } catch(error) {
          console.error("Error placing order: ", error);
          toast({
              title: 'Order Failed',
              description: 'There was a problem sending your order.',
              variant: 'destructive',
          });
       }
    };

    const totalItemsInCart = cart.reduce((total, item) => total + item.quantity, 0);
    const hasActiveOrders = tableData && tableData.orders && tableData.orders.some(o => o.status !== 'Served');

    if (loading || !tableData) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="w-12 h-12 animate-spin" /></div>
    }

    return (
        <div className="pb-32">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map(item => (
                    <Card key={item.id}>
                        <CardHeader>
                            <CardTitle>{item.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Image 
                                src={item.imageUrl} 
                                alt={item.name}
                                width={600}
                                height={400}
                                className="rounded-md mb-4 aspect-[3/2] object-cover"
                                data-ai-hint="food dish"
                            />
                            <CardDescription>{item.description}</CardDescription>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                            <div className="font-bold text-lg">${item.price.toFixed(2)}</div>
                            <div className="flex items-center gap-2">
                                <Button size="icon" variant="outline" onClick={() => removeFromCart(item.id)} disabled={getCartItemQuantity(item.id) === 0}>
                                    <MinusCircle />
                                </Button>
                                <span className="font-bold w-6 text-center">{getCartItemQuantity(item.id)}</span>
                                <Button size="icon" variant="outline" onClick={() => addToCart(item)}>
                                    <PlusCircle />
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>
                ))}
            </div>
            
            {(cart.length > 0 || hasActiveOrders) && (
                 <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t shadow-lg z-50">
                    <div className="max-w-4xl mx-auto">
                        {cart.length > 0 ? (
                             <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <ShoppingCart />
                                        Your New Order
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {cart.map(item => (
                                            <li key={item.menuItemId} className="flex justify-between">
                                                <span>{item.name} x{item.quantity}</span>
                                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                     <div className="border-t mt-2 pt-2 flex justify-between font-bold text-lg">
                                        <span>Total for new items</span>
                                        <span>${cart.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}</span>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full" onClick={handlePlaceOrder} disabled={loading}>
                                        Add to Order ({totalItemsInCart} items)
                                    </Button>
                                </CardFooter>
                            </Card>
                        ) : hasActiveOrders && tableData.orders ? (
                             <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Soup />
                                        Current Order Status
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {tableData.orders.filter(o => o.status !== 'Served').map(order => (
                                            <li key={order.id} className="flex justify-between items-center">
                                                <span>{order.name} x{order.quantity}</span>
                                                <span className={`text-sm px-2 py-1 rounded-full ${
                                                    order.status === 'Received' ? 'bg-blue-500/20 text-blue-500' : 'bg-orange-500/20 text-orange-500'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="text-xs text-muted-foreground mt-4">Status updates in real-time.</p>
                                </CardContent>
                            </Card>
                        ) : null}
                    </div>
                 </div>
            )}
        </div>
    );
}
