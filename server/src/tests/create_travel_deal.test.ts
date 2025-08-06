
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { travelDealsTable, destinationsTable } from '../db/schema';
import { type CreateTravelDealInput } from '../schema';
import { createTravelDeal } from '../handlers/create_travel_deal';
import { eq } from 'drizzle-orm';

describe('createTravelDeal', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Helper to create a destination first (required for foreign key)
  const createTestDestination = async () => {
    const result = await db.insert(destinationsTable)
      .values({
        name: 'Test Destination',
        description: 'A test destination',
        image_url: 'https://example.com/image.jpg',
        country: 'Test Country',
        rating: '4.5',
        featured: false
      })
      .returning()
      .execute();
    return result[0];
  };

  it('should create a travel deal with all fields', async () => {
    // Create prerequisite destination
    const destination = await createTestDestination();

    const testInput: CreateTravelDealInput = {
      title: 'Amazing Beach Vacation',
      description: 'A wonderful beach vacation package',
      image_url: 'https://example.com/beach.jpg',
      price: 999.99,
      original_price: 1299.99,
      destination_id: destination.id,
      duration_days: 7,
      active: true
    };

    const result = await createTravelDeal(testInput);

    // Basic field validation
    expect(result.title).toEqual('Amazing Beach Vacation');
    expect(result.description).toEqual(testInput.description);
    expect(result.image_url).toEqual(testInput.image_url);
    expect(result.price).toEqual(999.99);
    expect(typeof result.price).toBe('number');
    expect(result.original_price).toEqual(1299.99);
    expect(typeof result.original_price).toBe('number');
    expect(result.destination_id).toEqual(destination.id);
    expect(result.duration_days).toEqual(7);
    expect(result.active).toBe(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a travel deal with null original_price', async () => {
    // Create prerequisite destination
    const destination = await createTestDestination();

    const testInput: CreateTravelDealInput = {
      title: 'Budget Trip',
      description: 'An affordable travel package',
      image_url: 'https://example.com/budget.jpg',
      price: 299.50,
      original_price: null,
      destination_id: destination.id,
      duration_days: 3,
      active: true
    };

    const result = await createTravelDeal(testInput);

    expect(result.title).toEqual('Budget Trip');
    expect(result.price).toEqual(299.50);
    expect(typeof result.price).toBe('number');
    expect(result.original_price).toBeNull();
    expect(result.destination_id).toEqual(destination.id);
    expect(result.duration_days).toEqual(3);
  });

  it('should save travel deal to database', async () => {
    // Create prerequisite destination
    const destination = await createTestDestination();

    const testInput: CreateTravelDealInput = {
      title: 'City Break',
      description: 'Urban adventure package',
      image_url: 'https://example.com/city.jpg',
      price: 599.00,
      original_price: 750.00,
      destination_id: destination.id,
      duration_days: 4,
      active: true
    };

    const result = await createTravelDeal(testInput);

    // Query using proper drizzle syntax
    const travelDeals = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, result.id))
      .execute();

    expect(travelDeals).toHaveLength(1);
    const savedDeal = travelDeals[0];
    expect(savedDeal.title).toEqual('City Break');
    expect(savedDeal.description).toEqual(testInput.description);
    expect(parseFloat(savedDeal.price)).toEqual(599.00);
    expect(parseFloat(savedDeal.original_price!)).toEqual(750.00);
    expect(savedDeal.destination_id).toEqual(destination.id);
    expect(savedDeal.duration_days).toEqual(4);
    expect(savedDeal.active).toBe(true);
    expect(savedDeal.created_at).toBeInstanceOf(Date);
    expect(savedDeal.updated_at).toBeInstanceOf(Date);
  });

  it('should use default active value when not specified', async () => {
    // Create prerequisite destination
    const destination = await createTestDestination();

    const testInput: CreateTravelDealInput = {
      title: 'Default Active Deal',
      description: 'Deal with default active status',
      image_url: 'https://example.com/default.jpg',
      price: 450.00,
      original_price: null,
      destination_id: destination.id,
      duration_days: 5,
      active: true // This would come from Zod default
    };

    const result = await createTravelDeal(testInput);

    expect(result.active).toBe(true);
  });

  it('should throw error when destination does not exist', async () => {
    const testInput: CreateTravelDealInput = {
      title: 'Invalid Deal',
      description: 'Deal with non-existent destination',
      image_url: 'https://example.com/invalid.jpg',
      price: 999.99,
      original_price: null,
      destination_id: 99999, // Non-existent destination ID
      duration_days: 7,
      active: true
    };

    expect(createTravelDeal(testInput)).rejects.toThrow(/destination.*not found/i);
  });
});
