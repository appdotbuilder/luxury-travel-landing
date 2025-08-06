
import { db } from '../db';
import { travelDealsTable, destinationsTable } from '../db/schema';
import { type UpdateTravelDealInput, type TravelDeal } from '../schema';
import { eq } from 'drizzle-orm';

export async function updateTravelDeal(input: UpdateTravelDealInput): Promise<TravelDeal> {
  try {
    // Verify the travel deal exists
    const existingDeal = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, input.id))
      .execute();

    if (existingDeal.length === 0) {
      throw new Error(`Travel deal with id ${input.id} not found`);
    }

    // If destination_id is being updated, verify it exists
    if (input.destination_id !== undefined) {
      const destinationExists = await db.select()
        .from(destinationsTable)
        .where(eq(destinationsTable.id, input.destination_id))
        .execute();

      if (destinationExists.length === 0) {
        throw new Error(`Destination with id ${input.destination_id} not found`);
      }
    }

    // Prepare update values with numeric conversions
    const updateValues: any = {};

    if (input.title !== undefined) updateValues.title = input.title;
    if (input.description !== undefined) updateValues.description = input.description;
    if (input.image_url !== undefined) updateValues.image_url = input.image_url;
    if (input.price !== undefined) updateValues.price = input.price.toString();
    if (input.original_price !== undefined) {
      updateValues.original_price = input.original_price ? input.original_price.toString() : null;
    }
    if (input.destination_id !== undefined) updateValues.destination_id = input.destination_id;
    if (input.duration_days !== undefined) updateValues.duration_days = input.duration_days;
    if (input.active !== undefined) updateValues.active = input.active;

    // Always update the updated_at timestamp
    updateValues.updated_at = new Date();

    // Perform the update
    const result = await db.update(travelDealsTable)
      .set(updateValues)
      .where(eq(travelDealsTable.id, input.id))
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const updatedDeal = result[0];
    return {
      ...updatedDeal,
      price: parseFloat(updatedDeal.price),
      original_price: updatedDeal.original_price ? parseFloat(updatedDeal.original_price) : null
    };
  } catch (error) {
    console.error('Travel deal update failed:', error);
    throw error;
  }
}
