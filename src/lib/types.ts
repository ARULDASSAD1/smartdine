export type TableStatus = 'Available' | 'Occupied' | 'Reserved';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  status: 'Received' | 'In Preparation' | 'Served';
  price: number;
}

export interface Reservation {
  id: string;
  customerName: string;
  partySize: number;
  time: string;
}

export interface Table {
  id: number;
  status: TableStatus;
  capacity: number;
  reservation?: Reservation;
  orders: OrderItem[];
}
