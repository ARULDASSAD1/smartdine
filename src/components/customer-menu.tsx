'use client';

import { useState } from 'react';
import { menuItems } from '@/lib/data';
import type { OrderItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { MinusCircle, PlusCircle, ShoppingCart } from 'lucide-react';
import Image from 'next/image';

interface CustomerMenuProps {
    tableId: string;
}

type CartItem = {
    id: string;
    name: string;
    quantity: number;
}

export function CustomerMenu({ tableId }: CustomerMenuProps) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const { toast } = useToast();

    const addToCart = (itemId: string, itemName: string) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(item => item.id === itemId);
            if (existingItem) {
                return currentCart.map(item => item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...currentCart, { id: itemId, name: itemName, quantity: 1 }];
        });
    };

    const removeFromCart = (itemId: string) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(item => item.id === itemId);
            if (existingItem && existingItem.quantity > 1) {
                return currentCart.map(item => item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item);
            }
            return currentCart.filter(item => item.id !== itemId);
        });
    };

    const getCartItemQuantity = (itemId: string) => {
        return cart.find(item => item.id === itemId)?.quantity || 0;
    }

    const handlePlaceOrder = () => {
        // In a real app, this would send the order to the backend.
        console.log(`Order placed for table ${tableId}:`, cart);
        toast({
            title: 'Order Sent!',
            description: 'Your order has been sent to the kitchen.',
        });
        setCart([]);
    };

    const totalItemsInCart = cart.reduce((total, item) => total + item.quantity, 0);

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
                                src={`https://placehold.co/600x400.png`} 
                                alt={item.name}
                                width={600}
                                height={400}
                                className="rounded-md mb-4"
                                data-ai-hint="food dish"
                            />
                            <CardDescription>A delicious {item.name.toLowerCase()}.</CardDescription>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Button size="icon" variant="outline" onClick={() => removeFromCart(item.id)} disabled={getCartItemQuantity(item.id) === 0}>
                                    <MinusCircle />
                                </Button>
                                <span className="font-bold w-6 text-center">{getCartItemQuantity(item.id)}</span>
                                <Button size="icon" variant="outline" onClick={() => addToCart(item.id, item.name)}>
                                    <PlusCircle />
                                </Button>
                            </div>
                            <Button onClick={() => addToCart(item.id, item.name)}>Add to Order</Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {cart.length > 0 && (
                 <Card className="fixed bottom-4 right-4 w-80 shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingCart />
                            Your Order
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {cart.map(item => (
                                <li key={item.id} className="flex justify-between">
                                    <span>{item.name}</span>
                                    <span>x{item.quantity}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={handlePlaceOrder}>
                            Place Order ({totalItemsInCart} items)
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
