
import { db } from '../db';
import { tripPlansTable } from '../db/schema';
import { type CreateTripPlanInput, type TripPlan } from '../schema';

export const createTripPlan = async (input: CreateTripPlanInput): Promise<TripPlan> => {
  try {
    // Insert trip plan record
    const result = await db.insert(tripPlansTable)
      .values({
        destination: input.destination,
        start_date: input.start_date,
        end_date: input.end_date,
        travelers: input.travelers,
        email: input.email,
        phone: input.phone,
        budget: input.budget ? input.budget.toString() : null // Convert number to string for numeric column
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const tripPlan = result[0];
    return {
      ...tripPlan,
      budget: tripPlan.budget ? parseFloat(tripPlan.budget) : null // Convert string back to number
    };
  } catch (error) {
    console.error('Trip plan creation failed:', error);
    throw error;
  }
};
