
import { db } from '../db';
import { travelDealsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteTravelDeal(id: number): Promise<{ success: boolean }> {
  try {
    // Delete the travel deal by id
    const result = await db.delete(travelDealsTable)
      .where(eq(travelDealsTable.id, id))
      .execute();

    // Check if any rows were affected (deal existed and was deleted)
    return { success: (result.rowCount ?? 0) > 0 };
  } catch (error) {
    console.error('Travel deal deletion failed:', error);
    throw error;
  }
}
