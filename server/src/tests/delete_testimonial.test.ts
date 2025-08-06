
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type CreateTestimonialInput } from '../schema';
import { deleteTestimonial } from '../handlers/delete_testimonial';
import { eq } from 'drizzle-orm';

// Test testimonial data
const testTestimonial: CreateTestimonialInput = {
  user_name: 'John Doe',
  user_avatar: 'https://example.com/avatar.jpg',
  content: 'Amazing travel experience! Highly recommended.',
  rating: 5,
  location: 'Paris, France',
  active: true
};

describe('deleteTestimonial', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete a testimonial successfully', async () => {
    // Create a testimonial to delete
    const insertResult = await db.insert(testimonialsTable)
      .values(testTestimonial)
      .returning()
      .execute();

    const testimonialId = insertResult[0].id;

    // Delete the testimonial
    const result = await deleteTestimonial(testimonialId);

    expect(result.success).toBe(true);
  });

  it('should remove testimonial from database', async () => {
    // Create a testimonial to delete
    const insertResult = await db.insert(testimonialsTable)
      .values(testTestimonial)
      .returning()
      .execute();

    const testimonialId = insertResult[0].id;

    // Verify testimonial exists before deletion
    const beforeDelete = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, testimonialId))
      .execute();

    expect(beforeDelete).toHaveLength(1);

    // Delete the testimonial
    await deleteTestimonial(testimonialId);

    // Verify testimonial is removed from database
    const afterDelete = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, testimonialId))
      .execute();

    expect(afterDelete).toHaveLength(0);
  });

  it('should return success even for non-existent testimonial', async () => {
    // Try to delete a testimonial that doesn't exist
    const result = await deleteTestimonial(999);

    expect(result.success).toBe(true);
  });

  it('should not affect other testimonials', async () => {
    // Create multiple testimonials
    const testimonial1 = await db.insert(testimonialsTable)
      .values(testTestimonial)
      .returning()
      .execute();

    const testimonial2 = await db.insert(testimonialsTable)
      .values({
        ...testTestimonial,
        user_name: 'Jane Smith',
        content: 'Another great testimonial!'
      })
      .returning()
      .execute();

    // Delete only the first testimonial
    await deleteTestimonial(testimonial1[0].id);

    // Verify second testimonial still exists
    const remainingTestimonials = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, testimonial2[0].id))
      .execute();

    expect(remainingTestimonials).toHaveLength(1);
    expect(remainingTestimonials[0].user_name).toBe('Jane Smith');

    // Verify first testimonial is deleted
    const deletedTestimonial = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, testimonial1[0].id))
      .execute();

    expect(deletedTestimonial).toHaveLength(0);
  });
});
