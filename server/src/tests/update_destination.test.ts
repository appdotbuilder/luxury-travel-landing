
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { destinationsTable } from '../db/schema';
import { type CreateDestinationInput, type UpdateDestinationInput } from '../schema';
import { updateDestination } from '../handlers/update_destination';
import { eq } from 'drizzle-orm';

// Test data for creating a destination first
const testCreateInput: CreateDestinationInput = {
  name: 'Paris',
  description: 'The City of Light',
  image_url: 'https://example.com/paris.jpg',
  country: 'France',
  rating: 4.5,
  featured: false
};

describe('updateDestination', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update all destination fields', async () => {
    // Create a destination first
    const createResult = await db.insert(destinationsTable)
      .values({
        ...testCreateInput,
        rating: testCreateInput.rating.toString()
      })
      .returning()
      .execute();

    const createdId = createResult[0].id;

    const updateInput: UpdateDestinationInput = {
      id: createdId,
      name: 'Updated Paris',
      description: 'Updated description',
      image_url: 'https://example.com/updated-paris.jpg',
      country: 'Updated France',
      rating: 4.8,
      featured: true
    };

    const result = await updateDestination(updateInput);

    // Verify updated fields
    expect(result.id).toEqual(createdId);
    expect(result.name).toEqual('Updated Paris');
    expect(result.description).toEqual('Updated description');
    expect(result.image_url).toEqual('https://example.com/updated-paris.jpg');
    expect(result.country).toEqual('Updated France');
    expect(result.rating).toEqual(4.8);
    expect(result.featured).toEqual(true);
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update only specified fields', async () => {
    // Create a destination first
    const createResult = await db.insert(destinationsTable)
      .values({
        ...testCreateInput,
        rating: testCreateInput.rating.toString()
      })
      .returning()
      .execute();

    const createdId = createResult[0].id;

    const updateInput: UpdateDestinationInput = {
      id: createdId,
      name: 'Updated Name Only',
      rating: 4.9
    };

    const result = await updateDestination(updateInput);

    // Verify updated fields
    expect(result.name).toEqual('Updated Name Only');
    expect(result.rating).toEqual(4.9);
    
    // Verify unchanged fields
    expect(result.description).toEqual(testCreateInput.description);
    expect(result.image_url).toEqual(testCreateInput.image_url);
    expect(result.country).toEqual(testCreateInput.country);
    expect(result.featured).toEqual(testCreateInput.featured);
  });

  it('should save updated destination to database', async () => {
    // Create a destination first
    const createResult = await db.insert(destinationsTable)
      .values({
        ...testCreateInput,
        rating: testCreateInput.rating.toString()
      })
      .returning()
      .execute();

    const createdId = createResult[0].id;

    const updateInput: UpdateDestinationInput = {
      id: createdId,
      name: 'Database Test Update',
      featured: true
    };

    await updateDestination(updateInput);

    // Query database to verify changes
    const destinations = await db.select()
      .from(destinationsTable)
      .where(eq(destinationsTable.id, createdId))
      .execute();

    expect(destinations).toHaveLength(1);
    const saved = destinations[0];
    expect(saved.name).toEqual('Database Test Update');
    expect(saved.featured).toEqual(true);
    expect(parseFloat(saved.rating)).toEqual(testCreateInput.rating);
    expect(saved.updated_at).toBeInstanceOf(Date);
  });

  it('should throw error when destination not found', async () => {
    const updateInput: UpdateDestinationInput = {
      id: 99999,
      name: 'Non-existent'
    };

    await expect(updateDestination(updateInput)).rejects.toThrow(/not found/i);
  });

  it('should update the updated_at timestamp', async () => {
    // Create a destination first
    const createResult = await db.insert(destinationsTable)
      .values({
        ...testCreateInput,
        rating: testCreateInput.rating.toString()
      })
      .returning()
      .execute();

    const createdId = createResult[0].id;
    const originalUpdatedAt = createResult[0].updated_at;

    // Wait a moment to ensure different timestamp
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateInput: UpdateDestinationInput = {
      id: createdId,
      name: 'Timestamp Test'
    };

    const result = await updateDestination(updateInput);

    expect(result.updated_at).toBeInstanceOf(Date);
    expect(result.updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });
});
