
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tripPlansTable } from '../db/schema';
import { type CreateTripPlanInput } from '../schema';
import { createTripPlan } from '../handlers/create_trip_plan';
import { eq } from 'drizzle-orm';

// Test input with all fields
const testInput: CreateTripPlanInput = {
  destination: 'Paris, France',
  start_date: new Date('2024-06-01'),
  end_date: new Date('2024-06-07'),
  travelers: 2,
  email: 'test@example.com',
  phone: '+1234567890',
  budget: 2500.50
};

// Test input with minimal fields
const minimalTestInput: CreateTripPlanInput = {
  destination: 'Tokyo, Japan',
  start_date: new Date('2024-07-15'),
  end_date: new Date('2024-07-22'),
  travelers: 1,
  email: 'solo@traveler.com',
  phone: null,
  budget: null
};

describe('createTripPlan', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a trip plan with all fields', async () => {
    const result = await createTripPlan(testInput);

    // Basic field validation
    expect(result.destination).toEqual('Paris, France');
    expect(result.start_date).toEqual(new Date('2024-06-01'));
    expect(result.end_date).toEqual(new Date('2024-06-07'));
    expect(result.travelers).toEqual(2);
    expect(result.email).toEqual('test@example.com');
    expect(result.phone).toEqual('+1234567890');
    expect(result.budget).toEqual(2500.50);
    expect(typeof result.budget).toBe('number');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create a trip plan with minimal fields', async () => {
    const result = await createTripPlan(minimalTestInput);

    // Basic field validation
    expect(result.destination).toEqual('Tokyo, Japan');
    expect(result.start_date).toEqual(new Date('2024-07-15'));
    expect(result.end_date).toEqual(new Date('2024-07-22'));
    expect(result.travelers).toEqual(1);
    expect(result.email).toEqual('solo@traveler.com');
    expect(result.phone).toBeNull();
    expect(result.budget).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save trip plan to database', async () => {
    const result = await createTripPlan(testInput);

    // Query using proper drizzle syntax
    const tripPlans = await db.select()
      .from(tripPlansTable)
      .where(eq(tripPlansTable.id, result.id))
      .execute();

    expect(tripPlans).toHaveLength(1);
    const savedPlan = tripPlans[0];
    expect(savedPlan.destination).toEqual('Paris, France');
    expect(savedPlan.start_date).toEqual(new Date('2024-06-01'));
    expect(savedPlan.end_date).toEqual(new Date('2024-06-07'));
    expect(savedPlan.travelers).toEqual(2);
    expect(savedPlan.email).toEqual('test@example.com');
    expect(savedPlan.phone).toEqual('+1234567890');
    expect(parseFloat(savedPlan.budget!)).toEqual(2500.50);
    expect(savedPlan.created_at).toBeInstanceOf(Date);
  });

  it('should save trip plan with null optional fields to database', async () => {
    const result = await createTripPlan(minimalTestInput);

    // Query the database to verify data persistence
    const tripPlans = await db.select()
      .from(tripPlansTable)
      .where(eq(tripPlansTable.id, result.id))
      .execute();

    expect(tripPlans).toHaveLength(1);
    const savedPlan = tripPlans[0];
    expect(savedPlan.destination).toEqual('Tokyo, Japan');
    expect(savedPlan.travelers).toEqual(1);
    expect(savedPlan.email).toEqual('solo@traveler.com');
    expect(savedPlan.phone).toBeNull();
    expect(savedPlan.budget).toBeNull();
    expect(savedPlan.created_at).toBeInstanceOf(Date);
  });

  it('should handle date validation correctly', async () => {
    const result = await createTripPlan(testInput);

    // Verify dates are stored and retrieved correctly
    expect(result.start_date).toBeInstanceOf(Date);
    expect(result.end_date).toBeInstanceOf(Date);
    expect(result.start_date.getTime()).toEqual(new Date('2024-06-01').getTime());
    expect(result.end_date.getTime()).toEqual(new Date('2024-06-07').getTime());
  });
});
