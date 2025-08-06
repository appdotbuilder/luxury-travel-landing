
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type CreateDestinationInput } from '../schema';
import { createDestination } from '../handlers/create_destination';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateDestinationInput = {
  name: 'Bali, Indonesia',
  description: 'Experience the magic of Bali with its stunning beaches, ancient temples, and vibrant culture.',
  image_url: 'https://example.com/bali.jpg',
  country: 'Indonesia',
  rating: 4.8,
  featured: true
};

describe('createDestination', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a destination', async () => {
    const result = await createDestination(testInput);

    // Basic field validation
    expect(result.name).toEqual('Bali, Indonesia');
    expect(result.description).toEqual(testInput.description);
    expect(result.image_url).toEqual('https://example.com/bali.jpg');
    expect(result.country).toEqual('Indonesia');
    expect(result.rating).toEqual(4.8);
    expect(typeof result.rating).toEqual('number');
    expect(result.featured).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save destination to database', async () => {
    const result = await createDestination(testInput);

    // Query using proper drizzle syntax
    const destinations = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, result.id))
      .execute();

    expect(destinations).toHaveLength(1);
    expect(destinations[0].name).toEqual('Bali, Indonesia');
    expect(destinations[0].description).toEqual(testInput.description);
    expect(destinations[0].image_url).toEqual('https://example.com/bali.jpg');
    expect(destinations[0].country).toEqual('Indonesia');
    expect(parseFloat(destinations[0].rating)).toEqual(4.8);
    expect(destinations[0].featured).toEqual(true);
    expect(destinations[0].created_at).toBeInstanceOf(Date);
    expect(destinations[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create destination with default featured value', async () => {
    const inputWithDefault: CreateDestinationInput = {
      name: 'Tokyo, Japan',
      description: 'Discover the bustling metropolis of Tokyo with its blend of modern and traditional culture.',
      image_url: 'https://example.com/tokyo.jpg',
      country: 'Japan',
      rating: 4.7,
      featured: false // Zod default applied
    };

    const result = await createDestination(inputWithDefault);

    expect(result.featured).toEqual(false);
    expect(result.name).toEqual('Tokyo, Japan');
    expect(result.country).toEqual('Japan');
    expect(result.rating).toEqual(4.7);
  });

  it('should handle numeric rating conversion correctly', async () => {
    const result = await createDestination(testInput);

    // Verify rating is returned as number
    expect(typeof result.rating).toEqual('number');
    expect(result.rating).toEqual(4.8);

    // Verify it's stored correctly in database
    const destinations = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, result.id))
      .execute();

    // Database stores as string, but we convert on return
    expect(typeof destinations[0].rating).toEqual('string');
    expect(parseFloat(destinations[0].rating)).toEqual(4.8);
  });
});
