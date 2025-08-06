
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable, travelDealsTable } from '../db/schema';
import { type CreateDestinationInput, type CreateTravelDealInput } from '../schema';
import { getTravelDeals } from '../handlers/get_travel_deals';

// Test destination data
const testDestination: CreateDestinationInput = {
  name: 'Paris',
  description: 'The City of Light',
  image_url: 'https://example.com/paris.jpg',
  country: 'France',
  rating: 4.5,
  featured: true
};

// Test travel deal data
const testTravelDeal: CreateTravelDealInput = {
  title: 'Paris Getaway',
  description: 'Explore the romantic streets of Paris',
  image_url: 'https://example.com/paris-deal.jpg',
  price: 1299.99,
  original_price: 1599.99,
  destination_id: 1, // Will be set after creating destination
  duration_days: 7,
  active: true
};

describe('getTravelDeals', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no travel deals exist', async () => {
    const result = await getTravelDeals();
    
    expect(result).toEqual([]);
  });

  it('should return active travel deals', async () => {
    // Create prerequisite destination
    const destinationResult = await db.insert(destinationsTable)
      .values({
        name: testDestination.name,
        description: testDestination.description,
        image_url: testDestination.image_url,
        country: testDestination.country,
        rating: testDestination.rating.toString(),
        featured: testDestination.featured
      })
      .returning()
      .execute();

    // Create active travel deal
    await db.insert(travelDealsTable)
      .values({
        title: testTravelDeal.title,
        description: testTravelDeal.description,
        image_url: testTravelDeal.image_url,
        price: testTravelDeal.price.toString(),
        original_price: testTravelDeal.original_price!.toString(),
        destination_id: destinationResult[0].id,
        duration_days: testTravelDeal.duration_days,
        active: true
      })
      .execute();

    const result = await getTravelDeals();

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Paris Getaway');
    expect(result[0].description).toEqual(testTravelDeal.description);
    expect(result[0].price).toEqual(1299.99);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].original_price).toEqual(1599.99);
    expect(typeof result[0].original_price).toBe('number');
    expect(result[0].destination_id).toEqual(destinationResult[0].id);
    expect(result[0].duration_days).toEqual(7);
    expect(result[0].active).toBe(true);
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
  });

  it('should not return inactive travel deals', async () => {
    // Create prerequisite destination
    const destinationResult = await db.insert(destinationsTable)
      .values({
        name: testDestination.name,
        description: testDestination.description,
        image_url: testDestination.image_url,
        country: testDestination.country,
        rating: testDestination.rating.toString(),
        featured: testDestination.featured
      })
      .returning()
      .execute();

    // Create inactive travel deal
    await db.insert(travelDealsTable)
      .values({
        title: testTravelDeal.title,
        description: testTravelDeal.description,
        image_url: testTravelDeal.image_url,
        price: testTravelDeal.price.toString(),
        original_price: testTravelDeal.original_price!.toString(),
        destination_id: destinationResult[0].id,
        duration_days: testTravelDeal.duration_days,
        active: false
      })
      .execute();

    const result = await getTravelDeals();

    expect(result).toEqual([]);
  });

  it('should handle travel deals with null original_price', async () => {
    // Create prerequisite destination
    const destinationResult = await db.insert(destinationsTable)
      .values({
        name: testDestination.name,
        description: testDestination.description,
        image_url: testDestination.image_url,
        country: testDestination.country,
        rating: testDestination.rating.toString(),
        featured: testDestination.featured
      })
      .returning()
      .execute();

    // Create travel deal without original price
    await db.insert(travelDealsTable)
      .values({
        title: testTravelDeal.title,
        description: testTravelDeal.description,
        image_url: testTravelDeal.image_url,
        price: testTravelDeal.price.toString(),
        original_price: null,
        destination_id: destinationResult[0].id,
        duration_days: testTravelDeal.duration_days,
        active: true
      })
      .execute();

    const result = await getTravelDeals();

    expect(result).toHaveLength(1);
    expect(result[0].price).toEqual(1299.99);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].original_price).toBeNull();
  });

  it('should return multiple active travel deals', async () => {
    // Create prerequisite destination
    const destinationResult = await db.insert(destinationsTable)
      .values({
        name: testDestination.name,
        description: testDestination.description,
        image_url: testDestination.image_url,
        country: testDestination.country,
        rating: testDestination.rating.toString(),
        featured: testDestination.featured
      })
      .returning()
      .execute();

    // Create first travel deal
    await db.insert(travelDealsTable)
      .values({
        title: 'Paris Getaway',
        description: 'Explore the romantic streets of Paris',
        image_url: 'https://example.com/paris-deal.jpg',
        price: '1299.99',
        original_price: '1599.99',
        destination_id: destinationResult[0].id,
        duration_days: 7,
        active: true
      })
      .execute();

    // Create second travel deal
    await db.insert(travelDealsTable)
      .values({
        title: 'Paris Weekend',
        description: 'Quick weekend trip to Paris',
        image_url: 'https://example.com/paris-weekend.jpg',
        price: '599.99',
        original_price: null,
        destination_id: destinationResult[0].id,
        duration_days: 3,
        active: true
      })
      .execute();

    const result = await getTravelDeals();

    expect(result).toHaveLength(2);
    
    // Verify both deals are returned
    const titles = result.map(deal => deal.title);
    expect(titles).toContain('Paris Getaway');
    expect(titles).toContain('Paris Weekend');
    
    // Verify numeric conversions for both
    result.forEach(deal => {
      expect(typeof deal.price).toBe('number');
      if (deal.original_price !== null) {
        expect(typeof deal.original_price).toBe('number');
      }
    });
  });
});
