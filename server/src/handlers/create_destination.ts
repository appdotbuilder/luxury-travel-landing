
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type CreateDestinationInput, type Destination } from '../schema';

export const createDestination = async (input: CreateDestinationInput): Promise<Destination> => {
  try {
    // Insert destination record
    const result = await db.insert(destinationsTable)
      .values({
        name: input.name,
        description: input.description,
        image_url: input.image_url,
        country: input.country,
        rating: input.rating.toString(), // Convert number to string for numeric column
        featured: input.featured // Boolean column - no conversion needed
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const destination = result[0];
    return {
      ...destination,
      rating: parseFloat(destination.rating) // Convert string back to number
    };
  } catch (error) {
    console.error('Destination creation failed:', error);
    throw error;
  }
};
