
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type UpdateTestimonialInput, type Testimonial } from '../schema';
import { eq } from 'drizzle-orm';

export const updateTestimonial = async (input: UpdateTestimonialInput): Promise<Testimonial> => {
  try {
    const result = await db.update(testimonialsTable)
      .set({
        ...(input.user_name && { user_name: input.user_name }),
        ...(input.user_avatar !== undefined && { user_avatar: input.user_avatar }),
        ...(input.content && { content: input.content }),
        ...(input.rating && { rating: input.rating }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.active !== undefined && { active: input.active }),
        updated_at: new Date()
      })
      .where(eq(testimonialsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      throw new Error(`Testimonial with id ${input.id} not found`);
    }

    return result[0];
  } catch (error) {
    console.error('Testimonial update failed:', error);
    throw error;
  }
};
