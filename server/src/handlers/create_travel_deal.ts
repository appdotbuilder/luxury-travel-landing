
import { db } from '../db';
import { travelDealsTable, destinationsTable } from '../db/schema';
import { type CreateTravelDealInput, type TravelDeal } from '../schema';
import { eq } from 'drizzle-orm';

export const createTravelDeal = async (input: CreateTravelDealInput): Promise<TravelDeal> => {
  try {
    // Verify destination exists to prevent foreign key constraint violation
    const destination = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, input.destination_id))
      .execute();

    if (destination.length === 0) {
      throw new Error(`Destination with ID ${input.destination_id} not found`);
    }

    // Insert travel deal record
    const result = await db.insert(travelDealsTable)
      .values({
        title: input.title,
        description: input.description,
        image_url: input.image_url,
        price: input.price.toString(), // Convert number to string for numeric column
        original_price: input.original_price?.toString() || null, // Handle nullable numeric
        destination_id: input.destination_id,
        duration_days: input.duration_days,
        active: input.active
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const travelDeal = result[0];
    return {
      ...travelDeal,
      price: parseFloat(travelDeal.price), // Convert string back to number
      original_price: travelDeal.original_price ? parseFloat(travelDeal.original_price) : null
    };
  } catch (error) {
    console.error('Travel deal creation failed:', error);
    throw error;
  }
};
