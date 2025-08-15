import type { Table } from './types';

export const menuItems: { id: string; name: string }[] = [
  { id: '1', name: 'Steak Frites' },
  { id: '2', name: 'Mushroom Risotto' },
  { id: '3', name: 'Tuna Tartare' },
  { id: '4', name: 'Caesar Salad' },
  { id: '5', name: 'Chocolate Lava Cake' },
];

export const initialTables: Table[] = [
  { id: 1, status: 'Occupied', capacity: 4, reservation: { id: 'res1', customerName: 'Alice', partySize: 4, time: '19:00' }, orders: [{ id: 'ord1', name: 'Steak Frites', quantity: 2, status: 'In Preparation' }, { id: 'ord2', name: 'Mushroom Risotto', quantity: 1, status: 'Served' }] },
  { id: 2, status: 'Available', capacity: 2, orders: [] },
  { id: 3, status: 'Available', capacity: 6, orders: [] },
  { id: 4, status: 'Reserved', capacity: 4, reservation: { id: 'res2', customerName: 'Bob', partySize: 3, time: '19:30' }, orders: [] },
  { id: 5, status: 'Available', capacity: 2, orders: [] },
  { id: 6, status: 'Occupied', capacity: 8, reservation: { id: 'res3', customerName: 'Charlie', partySize: 7, time: '18:45' }, orders: [{ id: 'ord3', name: 'Caesar Salad', quantity: 4, status: 'Served' }, { id: 'ord4', name: 'Tuna Tartare', quantity: 2, status: 'Received' }] },
  { id: 7, status: 'Available', capacity: 4, orders: [] },
  { id: 8, status: 'Available', capacity: 4, orders: [] },
  { id: 9, status: 'Reserved', capacity: 2, reservation: { id: 'res4', customerName: 'Diana', partySize: 2, time: '20:00' }, orders: [] },
  { id: 10, status: 'Available', capacity: 6, orders: [] },
  { id: 11, status: 'Occupied', capacity: 4, reservation: { id: 'res5', customerName: 'Eve', partySize: 4, time: '19:15' }, orders: [{ id: 'ord5', name: 'Steak Frites', quantity: 4, status: 'In Preparation' }] },
  { id: 12, status: 'Available', capacity: 2, orders: [] },
];

export const turnoverData = [
  { day: "Monday", "Turnover Time (min)": 45 },
  { day: "Tuesday", "Turnover Time (min)": 48 },
  { day: "Wednesday", "Turnover Time (min)": 55 },
  { day: "Thursday", "Turnover Time (min)": 60 },
  { day: "Friday", "Turnover Time (min)": 75 },
  { day: "Saturday", "Turnover Time (min)": 80 },
  { day: "Sunday", "Turnover Time (min)": 70 },
];
