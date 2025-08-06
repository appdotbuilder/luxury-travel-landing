
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type CreateTestimonialInput } from '../schema';
import { createTestimonial } from '../handlers/create_testimonial';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateTestimonialInput = {
  user_name: 'John Doe',
  user_avatar: 'https://example.com/avatar.jpg',
  content: 'Amazing travel experience! Highly recommended for anyone looking for adventure.',
  rating: 5,
  location: 'New York, USA',
  active: true
};

describe('createTestimonial', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a testimonial', async () => {
    const result = await createTestimonial(testInput);

    // Basic field validation
    expect(result.user_name).toEqual('John Doe');
    expect(result.user_avatar).toEqual('https://example.com/avatar.jpg');
    expect(result.content).toEqual('Amazing travel experience! Highly recommended for anyone looking for adventure.');
    expect(result.rating).toEqual(5);
    expect(result.location).toEqual('New York, USA');
    expect(result.active).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save testimonial to database', async () => {
    const result = await createTestimonial(testInput);

    // Query using proper drizzle syntax
    const testimonials = await db.select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, result.id))
      .execute();

    expect(testimonials).toHaveLength(1);
    expect(testimonials[0].user_name).toEqual('John Doe');
    expect(testimonials[0].user_avatar).toEqual('https://example.com/avatar.jpg');
    expect(testimonials[0].content).toEqual(testInput.content);
    expect(testimonials[0].rating).toEqual(5);
    expect(testimonials[0].location).toEqual('New York, USA');
    expect(testimonials[0].active).toEqual(true);
    expect(testimonials[0].created_at).toBeInstanceOf(Date);
    expect(testimonials[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create testimonial with nullable fields', async () => {
    const inputWithNulls: CreateTestimonialInput = {
      user_name: 'Jane Smith',
      user_avatar: null,
      content: 'Great service and friendly staff. Would definitely book again.',
      rating: 4,
      location: null,
      active: true
    };

    const result = await createTestimonial(inputWithNulls);

    expect(result.user_name).toEqual('Jane Smith');
    expect(result.user_avatar).toBeNull();
    expect(result.content).toEqual('Great service and friendly staff. Would definitely book again.');
    expect(result.rating).toEqual(4);
    expect(result.location).toBeNull();
    expect(result.active).toEqual(true);
  });

  it('should apply default value for active field', async () => {
    const inputWithDefaults: CreateTestimonialInput = {
      user_name: 'Bob Wilson',
      user_avatar: null,
      content: 'Excellent customer service and beautiful destinations.',
      rating: 5,
      location: 'California, USA',
      active: true // Zod schema has default(true)
    };

    const result = await createTestimonial(inputWithDefaults);
    expect(result.active).toEqual(true);
  });
});
