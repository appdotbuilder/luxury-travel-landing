
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type UpdateDestinationInput, type Destination } from '../schema';
import { eq } from 'drizzle-orm';

export const updateDestination = async (input: UpdateDestinationInput): Promise<Destination> => {
  try {
    // Build the update object with only provided fields
    const updateData: any = {};
    
    if (input.name !== undefined) updateData.name = input.name;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.image_url !== undefined) updateData.image_url = input.image_url;
    if (input.country !== undefined) updateData.country = input.country;
    if (input.rating !== undefined) updateData.rating = input.rating.toString();
    if (input.featured !== undefined) updateData.featured = input.featured;
    
    // Always update the updated_at timestamp
    updateData.updated_at = new Date();

    // Update destination record
    const result = await db.update(destinationsTable)
      .set(updateData)
      .where(eq(destinationsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Destination with id ${input.id} not found`);
    }

    // Convert numeric fields back to numbers before returning
    const destination = result[0];
    return {
      ...destination,
      rating: parseFloat(destination.rating)
    };
  } catch (error) {
    console.error('Destination update failed:', error);
    throw error;
  }
};
