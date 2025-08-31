// This script is used to seed the Firestore database with initial data.
// To run this script, use the command: `npm run db:seed`

import { db } from '../lib/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { initialTables } from '../lib/data';

async function seedDatabase() {
  const batch = writeBatch(db);

  // Seed tables
  const tablesCollection = collection(db, 'tables');
  initialTables.forEach((table) => {
    const tableRef = doc(tablesCollection, table.id.toString());
    batch.set(tableRef, table);
  });

  try {
    await batch.commit();
    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database: ', error);
  }
}

seedDatabase();
