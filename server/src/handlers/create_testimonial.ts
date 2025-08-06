
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type CreateTestimonialInput, type Testimonial } from '../schema';

export const createTestimonial = async (input: CreateTestimonialInput): Promise<Testimonial> => {
  try {
    // Insert testimonial record
    const result = await db.insert(testimonialsTable)
      .values({
        user_name: input.user_name,
        user_avatar: input.user_avatar,
        content: input.content,
        rating: input.rating,
        location: input.location,
        active: input.active
      })
      .returning()
      .execute();

    const testimonial = result[0];
    return testimonial;
  } catch (error) {
    console.error('Testimonial creation failed:', error);
    throw error;
  }
};
