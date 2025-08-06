
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type CreateDestinationInput } from '../schema';
import { getDestinations } from '../handlers/get_destinations';

// Test destinations data
const testDestinations: CreateDestinationInput[] = [
  {
    name: 'Paris',
    description: 'The City of Light',
    image_url: 'https://example.com/paris.jpg',
    country: 'France',
    rating: 4.8,
    featured: true
  },
  {
    name: 'Tokyo',
    description: 'Modern metropolis meets tradition',
    image_url: 'https://example.com/tokyo.jpg',
    country: 'Japan',
    rating: 4.5,
    featured: false
  },
  {
    name: 'New York',
    description: 'The Big Apple',
    image_url: 'https://example.com/nyc.jpg',
    country: 'United States',
    rating: 4.2,
    featured: true
  }
];

describe('getDestinations', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no destinations exist', async () => {
    const result = await getDestinations();
    expect(result).toEqual([]);
  });

  it('should return all destinations', async () => {
    // Insert test data
    await db.insert(destinationsTable)
      .values(testDestinations.map(dest => ({
        ...dest,
        rating: dest.rating.toString()
      })))
      .execute();

    const result = await getDestinations();

    expect(result).toHaveLength(3);
    expect(result[0].name).toEqual('Paris');
    expect(result[1].name).toEqual('Tokyo');
    expect(result[2].name).toEqual('New York');
  });

  it('should return destinations with correct data types', async () => {
    await db.insert(destinationsTable)
      .values({
        name: 'Bali',
        description: 'Tropical paradise',
        image_url: 'https://example.com/bali.jpg',
        country: 'Indonesia',
        rating: '4.9',
        featured: true
      })
      .execute();

    const result = await getDestinations();

    expect(result).toHaveLength(1);
    const destination = result[0];
    
    // Verify field types and values
    expect(destination.id).toBeNumber();
    expect(destination.name).toBe('Bali');
    expect(destination.description).toBe('Tropical paradise');
    expect(destination.image_url).toBe('https://example.com/bali.jpg');
    expect(destination.country).toBe('Indonesia');
    expect(typeof destination.rating).toBe('number');
    expect(destination.rating).toBe(4.9);
    expect(destination.featured).toBe(true);
    expect(destination.created_at).toBeInstanceOf(Date);
    expect(destination.updated_at).toBeInstanceOf(Date);
  });

  it('should handle multiple destinations with different ratings', async () => {
    const destinations = [
      {
        name: 'Rome',
        description: 'Eternal City',
        image_url: 'https://example.com/rome.jpg',
        country: 'Italy',
        rating: '3.7',
        featured: false
      },
      {
        name: 'Sydney',
        description: 'Harbor city',
        image_url: 'https://example.com/sydney.jpg',
        country: 'Australia',
        rating: '4.6',
        featured: true
      }
    ];

    await db.insert(destinationsTable)
      .values(destinations)
      .execute();

    const result = await getDestinations();

    expect(result).toHaveLength(2);
    
    // Verify numeric conversion works correctly
    const rome = result.find(d => d.name === 'Rome');
    const sydney = result.find(d => d.name === 'Sydney');
    
    expect(rome?.rating).toBe(3.7);
    expect(typeof rome?.rating).toBe('number');
    expect(sydney?.rating).toBe(4.6);
    expect(typeof sydney?.rating).toBe('number');
  });
});
