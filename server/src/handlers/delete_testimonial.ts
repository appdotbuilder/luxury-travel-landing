
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteTestimonial(id: number): Promise<{ success: boolean }> {
  try {
    const result = await db.delete(testimonialsTable)
      .where(eq(testimonialsTable.id, id))
      .execute();

    return { success: true };
  } catch (error) {
    console.error('Testimonial deletion failed:', error);
    throw error;
  }
}
