
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type Destination } from '../schema';

export const getDestinations = async (): Promise<Destination[]> => {
  try {
    const results = await db.select()
      .from(destinationsTable)
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(destination => ({
      ...destination,
      rating: parseFloat(destination.rating)
    }));
  } catch (error) {
    console.error('Get destinations failed:', error);
    throw error;
  }
};
