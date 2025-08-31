'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, updateDoc, getDocs, getDoc } from 'firebase/firestore';
import type { MenuItem, OrderItem, Table } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { MinusCircle, PlusCircle, ShoppingCart, Loader2 } from 'lucide-react';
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
    }, [toast]);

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
         const tableDoc = await getDoc(tableRef);

         if (!tableDoc.exists()) {
             throw new Error("Table not found!");
         }

         const tableData = tableDoc.data() as Table;
         const existingOrders = tableData.orders || [];

         const newOrderItems: OrderItem[] = cart.map(item => ({
            id: `ord-${Date.now()}-${Math.random()}`, // More unique ID
            name: item.name,
            quantity: item.quantity,
            status: 'Received',
            price: item.price,
         }));

         await updateDoc(tableRef, {
             orders: [...existingOrders, ...newOrderItems]
         });
 
         toast({
             title: 'Order Sent!',
             description: 'Your order has been sent to the kitchen.',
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

    if (loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12 animate-spin" /></div>
    }

    return (
        <div>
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

            {cart.length > 0 && (
                 <Card className="fixed bottom-4 right-4 w-80 shadow-lg z-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingCart />
                            Your Order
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
                            <span>Total</span>
                            <span>${cart.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}</span>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={handlePlaceOrder} disabled={loading}>
                            Place Order ({totalItemsInCart} items)
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
