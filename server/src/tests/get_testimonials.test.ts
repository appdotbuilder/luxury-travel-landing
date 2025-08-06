
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { testimonialsTable } from '../db/schema';
import { type CreateTestimonialInput } from '../schema';
import { getTestimonials } from '../handlers/get_testimonials';

// Test testimonial data
const testTestimonial1: CreateTestimonialInput = {
  user_name: 'John Doe',
  user_avatar: 'https://example.com/avatar1.jpg',
  content: 'Amazing travel experience! Highly recommended for everyone.',
  rating: 5,
  location: 'New York, USA',
  active: true
};

const testTestimonial2: CreateTestimonialInput = {
  user_name: 'Jane Smith',
  user_avatar: null,
  content: 'Great service and wonderful destinations. Will book again!',
  rating: 4,
  location: 'London, UK',
  active: true
};

const inactiveTestimonial: CreateTestimonialInput = {
  user_name: 'Bob Johnson',
  user_avatar: null,
  content: 'Not satisfied with the service quality.',
  rating: 2,
  location: null,
  active: false
};

describe('getTestimonials', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no testimonials exist', async () => {
    const result = await getTestimonials();
    expect(result).toEqual([]);
  });

  it('should return all active testimonials', async () => {
    // Insert test testimonials
    await db.insert(testimonialsTable)
      .values([testTestimonial1, testTestimonial2, inactiveTestimonial])
      .execute();

    const result = await getTestimonials();

    expect(result).toHaveLength(2);
    expect(result[0].user_name).toEqual('John Doe');
    expect(result[0].content).toEqual(testTestimonial1.content);
    expect(result[0].rating).toEqual(5);
    expect(result[0].location).toEqual('New York, USA');
    expect(result[0].active).toBe(true);
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);

    expect(result[1].user_name).toEqual('Jane Smith');
    expect(result[1].user_avatar).toBeNull();
    expect(result[1].location).toEqual('London, UK');
  });

  it('should not return inactive testimonials', async () => {
    // Insert only inactive testimonial
    await db.insert(testimonialsTable)
      .values([inactiveTestimonial])
      .execute();

    const result = await getTestimonials();
    expect(result).toHaveLength(0);
  });

  it('should return testimonials ordered by creation date (newest first)', async () => {
    // Insert testimonials with slight delay to ensure different timestamps
    await db.insert(testimonialsTable)
      .values([testTestimonial1])
      .execute();

    // Add small delay
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(testimonialsTable)
      .values([testTestimonial2])
      .execute();

    const result = await getTestimonials();

    expect(result).toHaveLength(2);
    // The second testimonial should be first (newer)
    expect(result[0].user_name).toEqual('Jane Smith');
    expect(result[1].user_name).toEqual('John Doe');
    expect(result[0].created_at >= result[1].created_at).toBe(true);
  });
});
