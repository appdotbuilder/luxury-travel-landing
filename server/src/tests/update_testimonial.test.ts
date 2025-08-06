
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type CreateTestimonialInput, type UpdateTestimonialInput } from '../schema';
import { updateTestimonial } from '../handlers/update_testimonial';
import { eq } from 'drizzle-orm';

// Test data
const testCreateInput: CreateTestimonialInput = {
  user_name: 'John Doe',
  user_avatar: 'https://example.com/avatar.jpg',
  content: 'This is a great travel experience!',
  rating: 5,
  location: 'New York',
  active: true
};

const testUpdateInput: UpdateTestimonialInput = {
  id: 1,
  user_name: 'Updated User',
  content: 'Updated testimonial content',
  rating: 4,
  active: false
};

describe('updateTestimonial', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update a testimonial', async () => {
    // Create a testimonial first
    const created = await db.insert(testimonialsTable)
      .values(testCreateInput)
      .returning()
      .execute();

    const createdTestimonial = created[0];

    // Update the testimonial
    const result = await updateTestimonial({
      ...testUpdateInput,
      id: createdTestimonial.id
    });

    expect(result.id).toEqual(createdTestimonial.id);
    expect(result.user_name).toEqual('Updated User');
    expect(result.content).toEqual('Updated testimonial content');
    expect(result.rating).toEqual(4);
    expect(result.active).toBe(false);
    expect(result.user_avatar).toEqual(testCreateInput.user_avatar); // Should remain unchanged
    expect(result.location).toEqual(testCreateInput.location); // Should remain unchanged
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update testimonial in database', async () => {
    // Create a testimonial first
    const created = await db.insert(testimonialsTable)
      .values(testCreateInput)
      .returning()
      .execute();

    const createdTestimonial = created[0];

    // Update the testimonial
    await updateTestimonial({
      ...testUpdateInput,
      id: createdTestimonial.id
    });

    // Verify in database
    const testimonials = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, createdTestimonial.id))
      .execute();

    expect(testimonials).toHaveLength(1);
    const testimonial = testimonials[0];
    expect(testimonial.user_name).toEqual('Updated User');
    expect(testimonial.content).toEqual('Updated testimonial content');
    expect(testimonial.rating).toEqual(4);
    expect(testimonial.active).toBe(false);
    expect(testimonial.updated_at).toBeInstanceOf(Date);
  });

  it('should update only specified fields', async () => {
    // Create a testimonial first
    const created = await db.insert(testimonialsTable)
      .values(testCreateInput)
      .returning()
      .execute();

    const createdTestimonial = created[0];

    // Update only user_name
    const result = await updateTestimonial({
      id: createdTestimonial.id,
      user_name: 'Partially Updated User'
    });

    expect(result.user_name).toEqual('Partially Updated User');
    expect(result.content).toEqual(testCreateInput.content); // Should remain unchanged
    expect(result.rating).toEqual(testCreateInput.rating); // Should remain unchanged
    expect(result.active).toEqual(testCreateInput.active); // Should remain unchanged
  });

  it('should handle nullable fields correctly', async () => {
    // Create a testimonial first
    const created = await db.insert(testimonialsTable)
      .values({
        ...testCreateInput,
        user_avatar: null,
        location: null
      })
      .returning()
      .execute();

    const createdTestimonial = created[0];

    // Update nullable fields
    const result = await updateTestimonial({
      id: createdTestimonial.id,
      user_avatar: 'https://example.com/new-avatar.jpg',
      location: 'Los Angeles'
    });

    expect(result.user_avatar).toEqual('https://example.com/new-avatar.jpg');
    expect(result.location).toEqual('Los Angeles');
  });

  it('should set nullable fields to null', async () => {
    // Create a testimonial first
    const created = await db.insert(testimonialsTable)
      .values(testCreateInput)
      .returning()
      .execute();

    const createdTestimonial = created[0];

    // Update nullable fields to null
    const result = await updateTestimonial({
      id: createdTestimonial.id,
      user_avatar: null,
      location: null
    });

    expect(result.user_avatar).toBeNull();
    expect(result.location).toBeNull();
  });

  it('should throw error for non-existent testimonial', async () => {
    await expect(updateTestimonial({
      id: 999,
      user_name: 'Non-existent User'
    })).rejects.toThrow(/not found/i);
  });
});
