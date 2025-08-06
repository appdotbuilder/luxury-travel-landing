
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { travelDealsTable, destinationsTable } from '../db/schema';
import { type UpdateTravelDealInput, type CreateDestinationInput } from '../schema';
import { updateTravelDeal } from '../handlers/update_travel_deal';
import { eq } from 'drizzle-orm';

// Test destination data
const testDestination: CreateDestinationInput = {
  name: 'Paris',
  description: 'City of Light',
  image_url: 'https://example.com/paris.jpg',
  country: 'France',
  rating: 4.5,
  featured: true
};

describe('updateTravelDeal', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let destinationId: number;
  let travelDealId: number;

  beforeEach(async () => {
    // Create prerequisite destination
    const destinationResult = await db.insert(destinationsTable)
      .values({
        ...testDestination,
        rating: testDestination.rating.toString()
      })
      .returning()
      .execute();
    
    destinationId = destinationResult[0].id;

    // Create test travel deal
    const dealResult = await db.insert(travelDealsTable)
      .values({
        title: 'Original Deal',
        description: 'Original description',
        image_url: 'https://example.com/original.jpg',
        price: '999.99',
        original_price: '1199.99',
        destination_id: destinationId,
        duration_days: 7,
        active: true
      })
      .returning()
      .execute();

    travelDealId = dealResult[0].id;
  });

  it('should update a travel deal with all fields', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      title: 'Updated Deal',
      description: 'Updated description',
      image_url: 'https://example.com/updated.jpg',
      price: 799.99,
      original_price: 999.99,
      destination_id: destinationId,
      duration_days: 5,
      active: false
    };

    const result = await updateTravelDeal(updateInput);

    expect(result.id).toEqual(travelDealId);
    expect(result.title).toEqual('Updated Deal');
    expect(result.description).toEqual('Updated description');
    expect(result.image_url).toEqual('https://example.com/updated.jpg');
    expect(result.price).toEqual(799.99);
    expect(typeof result.price).toBe('number');
    expect(result.original_price).toEqual(999.99);
    expect(typeof result.original_price).toBe('number');
    expect(result.destination_id).toEqual(destinationId);
    expect(result.duration_days).toEqual(5);
    expect(result.active).toEqual(false);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update only specified fields', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      title: 'Partially Updated Deal',
      price: 699.99
    };

    const result = await updateTravelDeal(updateInput);

    expect(result.title).toEqual('Partially Updated Deal');
    expect(result.price).toEqual(699.99);
    expect(result.description).toEqual('Original description'); // Should remain unchanged
    expect(result.duration_days).toEqual(7); // Should remain unchanged
  });

  it('should save updated deal to database', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      title: 'Database Test Deal',
      price: 599.99
    };

    await updateTravelDeal(updateInput);

    const deals = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, travelDealId))
      .execute();

    expect(deals).toHaveLength(1);
    expect(deals[0].title).toEqual('Database Test Deal');
    expect(parseFloat(deals[0].price)).toEqual(599.99);
  });

  it('should handle null original_price', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      original_price: null
    };

    const result = await updateTravelDeal(updateInput);

    expect(result.original_price).toBeNull();
  });

  it('should throw error for non-existent travel deal', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: 99999,
      title: 'Should Fail'
    };

    expect(updateTravelDeal(updateInput)).rejects.toThrow(/travel deal.*not found/i);
  });

  it('should throw error for invalid destination_id', async () => {
    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      destination_id: 99999
    };

    expect(updateTravelDeal(updateInput)).rejects.toThrow(/destination.*not found/i);
  });

  it('should update updated_at timestamp', async () => {
    // Get original timestamp
    const originalDeal = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, travelDealId))
      .execute();

    const originalTimestamp = originalDeal[0].updated_at;

    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateInput: UpdateTravelDealInput = {
      id: travelDealId,
      title: 'Timestamp Test'
    };

    const result = await updateTravelDeal(updateInput);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalTimestamp.getTime());
  });
});
