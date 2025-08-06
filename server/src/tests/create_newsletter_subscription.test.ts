
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { newsletterSubscriptionsTable } from '../db/schema';
import { type CreateNewsletterSubscriptionInput } from '../schema';
import { createNewsletterSubscription } from '../handlers/create_newsletter_subscription';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateNewsletterSubscriptionInput = {
  email: 'test@example.com'
};

describe('createNewsletterSubscription', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a newsletter subscription', async () => {
    const result = await createNewsletterSubscription(testInput);

    // Basic field validation
    expect(result.email).toEqual('test@example.com');
    expect(result.active).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.subscribed_at).toBeInstanceOf(Date);
  });

  it('should save newsletter subscription to database', async () => {
    const result = await createNewsletterSubscription(testInput);

    // Query using proper drizzle syntax
    const subscriptions = await db.select()
      .from(newsletterSubscriptionsTable)
      .where(eq(newsletterSubscriptionsTable.id, result.id))
      .execute();

    expect(subscriptions).toHaveLength(1);
    expect(subscriptions[0].email).toEqual('test@example.com');
    expect(subscriptions[0].active).toEqual(true);
    expect(subscriptions[0].subscribed_at).toBeInstanceOf(Date);
  });

  it('should create subscription with default values', async () => {
    const result = await createNewsletterSubscription(testInput);

    // Verify default values are applied
    expect(result.active).toEqual(true);
    expect(result.subscribed_at).toBeInstanceOf(Date);
    
    // Verify in database
    const subscriptions = await db.select()
      .from(newsletterSubscriptionsTable)
      .where(eq(newsletterSubscriptionsTable.email, 'test@example.com'))
      .execute();

    expect(subscriptions[0].active).toEqual(true);
    expect(subscriptions[0].subscribed_at).toBeInstanceOf(Date);
  });

  it('should handle different email formats', async () => {
    const emailVariations = [
      'user@domain.com',
      'test.email+tag@example.org',
      'user123@subdomain.domain.net'
    ];

    for (const email of emailVariations) {
      const input = { email };
      const result = await createNewsletterSubscription(input);

      expect(result.email).toEqual(email);
      expect(result.active).toEqual(true);
    }

    // Verify all were saved - only count the ones from this test
    const allSubscriptions = await db.select()
      .from(newsletterSubscriptionsTable)
      .execute();

    expect(allSubscriptions).toHaveLength(emailVariations.length); // Only the 3 from this test
  });
});
