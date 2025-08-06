
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type CreateDestinationInput } from '../schema';
import { getFeaturedDestinations } from '../handlers/get_featured_destinations';

const testDestination1: CreateDestinationInput = {
  name: 'Featured Destination 1',
  description: 'A beautiful featured destination',
  image_url: 'https://example.com/image1.jpg',
  country: 'Country 1',
  rating: 4.5,
  featured: true
};

const testDestination2: CreateDestinationInput = {
  name: 'Regular Destination',
  description: 'A regular destination',
  image_url: 'https://example.com/image2.jpg',
  country: 'Country 2',
  rating: 3.8,
  featured: false
};

const testDestination3: CreateDestinationInput = {
  name: 'Featured Destination 2',
  description: 'Another featured destination',
  image_url: 'https://example.com/image3.jpg',
  country: 'Country 3',
  rating: 4.9,
  featured: true
};

describe('getFeaturedDestinations', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return only featured destinations', async () => {
    // Create test destinations
    await db.insert(destinationsTable)
      .values([
        {
          ...testDestination1,
          rating: testDestination1.rating.toString()
        },
        {
          ...testDestination2,
          rating: testDestination2.rating.toString()
        },
        {
          ...testDestination3,
          rating: testDestination3.rating.toString()
        }
      ])
      .execute();

    const results = await getFeaturedDestinations();

    expect(results).toHaveLength(2);
    expect(results.every(dest => dest.featured)).toBe(true);
    
    const names = results.map(dest => dest.name);
    expect(names).toContain('Featured Destination 1');
    expect(names).toContain('Featured Destination 2');
    expect(names).not.toContain('Regular Destination');
  });

  it('should return empty array when no featured destinations exist', async () => {
    // Create only non-featured destinations
    await db.insert(destinationsTable)
      .values({
        ...testDestination2,
        rating: testDestination2.rating.toString()
      })
      .execute();

    const results = await getFeaturedDestinations();

    expect(results).toHaveLength(0);
  });

  it('should convert numeric rating correctly', async () => {
    // Create featured destination
    await db.insert(destinationsTable)
      .values({
        ...testDestination1,
        rating: testDestination1.rating.toString()
      })
      .execute();

    const results = await getFeaturedDestinations();

    expect(results).toHaveLength(1);
    expect(typeof results[0].rating).toBe('number');
    expect(results[0].rating).toEqual(4.5);
  });

  it('should return complete destination objects', async () => {
    // Create featured destination
    await db.insert(destinationsTable)
      .values({
        ...testDestination1,
        rating: testDestination1.rating.toString()
      })
      .execute();

    const results = await getFeaturedDestinations();

    expect(results).toHaveLength(1);
    const destination = results[0];
    
    expect(destination.id).toBeDefined();
    expect(destination.name).toEqual('Featured Destination 1');
    expect(destination.description).toEqual(testDestination1.description);
    expect(destination.image_url).toEqual(testDestination1.image_url);
    expect(destination.country).toEqual(testDestination1.country);
    expect(destination.rating).toEqual(4.5);
    expect(destination.featured).toBe(true);
    expect(destination.created_at).toBeInstanceOf(Date);
    expect(destination.updated_at).toBeInstanceOf(Date);
  });
});
