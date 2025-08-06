
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteDestination(id: number): Promise<{ success: boolean }> {
  try {
    const result = await db.delete(destinationsTable)
      .where(eq(destinationsTable.id, id))
      .execute();

    return { success: true };
  } catch (error) {
    console.error('Destination deletion failed:', error);
    throw error;
  }
}
