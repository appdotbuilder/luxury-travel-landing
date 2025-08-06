
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable, travelDealsTable } from '../db/schema';
import { deleteTravelDeal } from '../handlers/delete_travel_deal';
import { eq } from 'drizzle-orm';

describe('deleteTravelDeal', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should delete an existing travel deal', async () => {
    // Create a destination first (required for foreign key)
    const destinationResult = await db.insert(destinationsTable)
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

    const destinationId = destinationResult[0].id;

    // Create a travel deal
    const dealResult = await db.insert(travelDealsTable)
      .values({
        title: 'Test Deal',
        description: 'A test travel deal',
        image_url: 'https://example.com/deal.jpg',
        price: '999.99',
        original_price: '1199.99',
        destination_id: destinationId,
        duration_days: 7,
        active: true
      })
      .returning()
      .execute();

    const dealId = dealResult[0].id;

    // Delete the travel deal
    const result = await deleteTravelDeal(dealId);

    // Verify deletion was successful
    expect(result.success).toBe(true);

    // Verify deal no longer exists in database
    const deals = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, dealId))
      .execute();

    expect(deals).toHaveLength(0);
  });

  it('should return false when deleting non-existent travel deal', async () => {
    // Try to delete a deal that doesn't exist
    const result = await deleteTravelDeal(99999);

    // Should return success: false since no rows were affected
    expect(result.success).toBe(false);
  });

  it('should not affect other travel deals when deleting one', async () => {
    // Create a destination first
    const destinationResult = await db.insert(destinationsTable)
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

    const destinationId = destinationResult[0].id;

    // Create two travel deals
    const deal1Result = await db.insert(travelDealsTable)
      .values({
        title: 'Test Deal 1',
        description: 'First test travel deal',
        image_url: 'https://example.com/deal1.jpg',
        price: '799.99',
        original_price: null,
        destination_id: destinationId,
        duration_days: 5,
        active: true
      })
      .returning()
      .execute();

    const deal2Result = await db.insert(travelDealsTable)
      .values({
        title: 'Test Deal 2',
        description: 'Second test travel deal',
        image_url: 'https://example.com/deal2.jpg',
        price: '1299.99',
        original_price: '1499.99',
        destination_id: destinationId,
        duration_days: 10,
        active: true
      })
      .returning()
      .execute();

    const deal1Id = deal1Result[0].id;
    const deal2Id = deal2Result[0].id;

    // Delete the first deal
    const result = await deleteTravelDeal(deal1Id);

    // Verify deletion was successful
    expect(result.success).toBe(true);

    // Verify first deal is gone
    const deal1Check = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, deal1Id))
      .execute();

    expect(deal1Check).toHaveLength(0);

    // Verify second deal still exists
    const deal2Check = await db.select()
      .from(travelDealsTable)
      .where(eq(travelDealsTable.id, deal2Id))
      .execute();

    expect(deal2Check).toHaveLength(1);
    expect(deal2Check[0].title).toBe('Test Deal 2');
  });
});
