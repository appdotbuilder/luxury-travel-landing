
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type Destination } from '../schema';
import { eq } from 'drizzle-orm';

export const getFeaturedDestinations = async (): Promise<Destination[]> => {
  try {
    const results = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.featured, true))
      .execute();

    // Convert numeric fields back to numbers
    return results.map(destination => ({
      ...destination,
      rating: parseFloat(destination.rating)
    }));
  } catch (error) {
    console.error('Featured destinations fetch failed:', error);
    throw error;
  }
};
