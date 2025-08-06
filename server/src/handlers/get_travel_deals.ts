
import { db } from '../db';
import { travelDealsTable } from '../db/schema';
import { type TravelDeal } from '../schema';
import { eq } from 'drizzle-orm';

export const getTravelDeals = async (): Promise<TravelDeal[]> => {
  try {
    // Fetch all active travel deals
    const results = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.active, true))
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(deal => ({
      ...deal,
      price: parseFloat(deal.price),
      original_price: deal.original_price ? parseFloat(deal.original_price) : null
    }));
  } catch (error) {
    console.error('Failed to fetch travel deals:', error);
    throw error;
  }
};
