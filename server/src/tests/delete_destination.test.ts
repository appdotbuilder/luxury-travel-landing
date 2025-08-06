
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable, travelDealsTable } from '../db/schema';
import { type CreateDestinationInput, type CreateTravelDealInput } from '../schema';
import { deleteDestination } from '../handlers/delete_destination';
import { eq } from 'drizzle-orm';

// Test destination input
const testDestination: CreateDestinationInput = {
  name: 'Test Destination',
  description: 'A beautiful test destination',
  image_url: 'https://example.com/test.jpg',
  country: 'Test Country',
  rating: 4.5,
  featured: false
};

describe('deleteDestination', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete a destination', async () => {
    // Create a test destination
    const [createdDestination] = await db.insert(destinationsTable)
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

    // Delete the destination
    const result = await deleteDestination(createdDestination.id);

    expect(result.success).toBe(true);

    // Verify destination was deleted
    const destinations = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, createdDestination.id))
      .execute();

    expect(destinations).toHaveLength(0);
  });

  it('should succeed even when destination does not exist', async () => {
    const result = await deleteDestination(999);

    expect(result.success).toBe(true);
  });

  it('should fail when destination has associated travel deals', async () => {
    // Create a test destination
    const [createdDestination] = await db.insert(destinationsTable)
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

    // Create a travel deal that references this destination
    const testTravelDeal: CreateTravelDealInput = {
      title: 'Test Deal',
      description: 'A great test deal',
      image_url: 'https://example.com/deal.jpg',
      price: 299.99,
      original_price: 399.99,
      destination_id: createdDestination.id,
      duration_days: 7,
      active: true
    };

    await db.insert(travelDealsTable)
      .values({
        title: testTravelDeal.title,
        description: testTravelDeal.description,
        image_url: testTravelDeal.image_url,
        price: testTravelDeal.price.toString(),
        original_price: testTravelDeal.original_price?.toString() || null,
        destination_id: testTravelDeal.destination_id,
        duration_days: testTravelDeal.duration_days,
        active: testTravelDeal.active
      })
      .execute();

    // Attempt to delete the destination should fail due to foreign key constraint
    await expect(deleteDestination(createdDestination.id))
      .rejects
      .toThrow(/foreign key constraint/i);
  });

  it('should verify destination exists in database after creation', async () => {
    // Create a test destination
    const [createdDestination] = await db.insert(destinationsTable)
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

    // Verify destination exists before deletion
    const beforeDelete = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, createdDestination.id))
      .execute();

    expect(beforeDelete).toHaveLength(1);
    expect(beforeDelete[0].name).toEqual('Test Destination');

    // Delete and verify
    await deleteDestination(createdDestination.id);

    const afterDelete = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, createdDestination.id))
      .execute();

    expect(afterDelete).toHaveLength(0);
  });
});
