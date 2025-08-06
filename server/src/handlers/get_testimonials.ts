
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type Testimonial } from '../schema';
import { eq, desc } from 'drizzle-orm';

export const getTestimonials = async (): Promise<Testimonial[]> => {
  try {
    // Fetch all active testimonials, ordered by creation date (newest first)
    const results = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.active, true))
      .orderBy(desc(testimonialsTable.created_at))
      .execute();

    // Return testimonials (no numeric conversion needed for this table)
    return results;
  } catch (error) {
    console.error('Failed to fetch testimonials:', error);
    throw error;
  }
};
