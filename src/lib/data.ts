import type { Table } from './types';

// This file now primarily serves as a source for initial data seeding
// or for components that still rely on static data before being
// fully converted to Firestore.

// Note: The `menuItems` array has been removed as menu data is now
// managed in Firestore via the Menu Management page.

export const initialTables: Table[] = [
  { id: 1, status: 'Available', capacity: 4, orders: [] },
  { id: 2, status: 'Available', capacity: 2, orders: [] },
  { id: 3, status: 'Available', capacity: 6, orders: [] },
  { id: 4, status: 'Available', capacity: 4, orders: [] },
  { id: 5, status: 'Available', capacity: 2, orders: [] },
  { id: 6, status: 'Available', capacity: 8, orders: [] },
  { id: 7, status: 'Available', capacity: 4, orders: [] },
  { id: 8, status: 'Available', capacity: 4, orders: [] },
  { id: 9, status: 'Available', capacity: 2, orders: [] },
  { id: 10, status: 'Available', capacity: 6, orders: [] },
  { id: 11, status: 'Available', capacity: 4, orders: [] },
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
